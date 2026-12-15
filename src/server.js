const AIReview = require("./models/AIReview");
const express = require("express");
require("dotenv").config();

const connectDB = require("./config/db");

const { reviewPullRequest } = require("./services/aiService");

const {
  getPullRequest,
  getPullRequestFiles,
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

app.get("/api/github/pull-request/:number/review", async (req, res) => {
  try {
    const pullNumber = Number(req.params.number);

    // Fetch changed files from GitHub
    const files = await getPullRequestFiles(
      process.env.GITHUB_OWNER,
      process.env.GITHUB_REPO,
      pullNumber
    );

    // Send code changes to Gemini for review
    const review = await reviewPullRequest(files);

    // Save AI review results in MongoDB
    const savedReview = await AIReview.create({
      repository: `${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}`,
      pullRequestNumber: pullNumber,
      summary: review.summary,
      issues: review.issues,
    });

    // Return review results
    res.status(200).json({
      success: true,
      message: "AI review completed and saved successfully",
      pullRequest: pullNumber,
      reviewId: savedReview._id,
      review,
    });

  } catch (error) {
    console.error("AI Review Error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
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
app.get("/api/reviews", async (req, res) => {
  try {
    const reviews = await AIReview.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: reviews.length,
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

startServer();
