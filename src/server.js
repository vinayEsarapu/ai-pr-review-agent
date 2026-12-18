const AIReview = require("./models/AIReview");
const ReviewAttempt = require("./models/ReviewAttempt");
const express = require("express");
require("dotenv").config();

const connectDB = require("./config/db");

const { reviewPullRequest } = require("./services/aiService");

const {
  getPullRequest,
  getPullRequestFiles,
   getOpenPullRequests
} = require("./services/githubService");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(require("cors")({
  origin: "http://localhost:5173",
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("AI PR Review Agent Server is running!");
});

// GitHub Pull Request route
app.get("/api/github/pull-request/:pullNumber", async (req, res) => {
  try {
    const { pullNumber } = req.params;

    const owner = process.env.GITHUB_OWNER;
    const repo = process.env.GITHUB_REPO;

    const pullRequest = await getPullRequest(
      owner,
      repo,
      Number(pullNumber)
    );

    res.status(200).json({
      success: true,
      data: {
        title: pullRequest.title,
        number: pullRequest.number,
        state: pullRequest.state,
        author: pullRequest.user.login,
        description: pullRequest.body,
        html_url: pullRequest.html_url,
      },
    });
  } catch (error) {
    console.error("Error fetching Pull Request:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch Pull Request details",
    });
  }
});

// Fetch files modified in a Pull Request
app.get("/api/github/pull-request/:number/files", async (req, res) => {
  try {
    const pullNumber = Number(req.params.number);

    const files = await getPullRequestFiles(
      process.env.GITHUB_OWNER,
      process.env.GITHUB_REPO,
      pullNumber
    );

    res.status(200).json({
      success: true,
      count: files.length,
      files: files,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch Pull Request files",
      error: error.message,
    });
  }
});

// AI Pull Request Review route


app.post("/api/github/pull-request/review", async (req, res) => {
  try {
    const { owner, repo, pullNumber } = req.body;

    // Validate inputs
    if (!owner || !repo || !pullNumber) {
      return res.status(400).json({
        success: false,
        message: "Owner, repository name and PR number are required",
      });
    }

    const number = Number(pullNumber);

    if (!Number.isInteger(number) || number <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid Pull Request number",
      });
    }

    // Fetch Pull Request details
    const pullRequest = await getPullRequest(
      owner,
      repo,
      number
    );

    // Fetch changed files
    const files = await getPullRequestFiles(
      owner,
      repo,
      number
    );

    if (!files.length) {
      return res.status(400).json({
        success: false,
        message: "No changed files found in this Pull Request",
      });
    }

    // Generate AI review
    const review = await reviewPullRequest(files);

    // Save review in MongoDB
    const savedReview = await AIReview.create({
      repository: `${owner}/${repo}`,
      pullRequestNumber: number,
      summary: review.summary,
      issues: review.issues,
    });

    // Return results
    res.status(200).json({
      success: true,
      message: "AI review completed successfully",
      pullRequest: {
        number: pullRequest.number,
        title: pullRequest.title,
        author: pullRequest.user.login,
        state: pullRequest.state,
        html_url: pullRequest.html_url,
      },
      reviewId: savedReview._id,
      review,
    });

 
    } catch (error) {
    console.error("AI Review Error:", error.message);

    // Record failed review attempt
    try {
      const { owner, repo, pullNumber } = req.body;

      if (owner && repo && Number(pullNumber) > 0) {
        await ReviewAttempt.create({
          repository: `${owner}/${repo}`,
          pullRequestNumber: Number(pullNumber),
          status: "failed",
          errorMessage: error.message || "Unknown review error",
        });
      }
    } catch (saveError) {
      console.error(
        "Failed to save review attempt:",
        saveError.message
      );
    }

    const statusCode = error.status || 500;

    const message = error.status
      ? error.message
      : "Failed to complete AI review. Check repository access and Pull Request details.";

    res.status(statusCode).json({
      success: false,
      message,
    });
  }

});


// Fetch all open Pull Requests
app.get("/api/github/pull-requests", async (req, res) => {
  try {
    const owner = process.env.GITHUB_OWNER;
    const repo = process.env.GITHUB_REPO;

    const pullRequests = await getOpenPullRequests(owner, repo);

    res.status(200).json({
      success: true,
      count: pullRequests.length,
      pullRequests,
    });
  } catch (error) {
    console.error("Error fetching open Pull Requests:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch Pull Requests from GitHub",
    });
  }
});

// Start server after successful database connection
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};


// Get all saved AI reviews

// Get saved AI reviews with pagination
app.get("/api/reviews", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 10;
    const skip = (page - 1) * limit;

    const totalReviews = await AIReview.countDocuments();

    const reviews = await AIReview.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: reviews.length,
      totalReviews,
      currentPage: page,
      totalPages: Math.ceil(totalReviews / limit),
      reviews,
    });

  } catch (error) {
    console.error("Fetch Reviews Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch review history",
    });
  }
});


 // Get Dashboard statistics
// Get Dashboard statistics
app.get("/api/reviews/stats", async (req, res) => {
  try {
    const [reviewStats, failedReviews] = await Promise.all([
      AIReview.aggregate([
        {
          $group: {
            _id: null,
            totalReviews: { $sum: 1 },
            totalIssues: {
              $sum: {
                $size: { $ifNull: ["$issues", []] }
              }
            }
          }
        }
      ]),

      ReviewAttempt.countDocuments({ status: "failed" })
    ]);

    const stats = reviewStats[0] || {
      totalReviews: 0,
      totalIssues: 0
    };

    res.status(200).json({
      success: true,
      totalReviews: stats.totalReviews,
      successfulReviews: stats.totalReviews,
      totalIssues: stats.totalIssues,
      failedReviews
    });

  } catch (error) {
    console.error("Dashboard Statistics Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch Dashboard statistics"
    });
  }
});

 // Get a specific AI review by MongoDB ID
app.get("/api/reviews/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const review = await AIReview.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    res.status(200).json({
      success: true,
      review,
    });

  } catch (error) {
    console.error("Fetch Review Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch review",
    });
  }
});

 // Delete a saved AI review
app.delete("/api/reviews/:id", async (req, res) => {
  try {
    const review = await AIReview.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });

  } catch (error) {
    console.error("Delete Review Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
});

startServer();
