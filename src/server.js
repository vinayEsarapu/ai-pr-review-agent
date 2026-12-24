const AIReview = require("./models/AIReview");
const ReviewAttempt = require("./models/ReviewAttempt");
const WebhookEvent = require("./models/WebhookEvent");
const express = require("express");
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const crypto = require("crypto");
require("dotenv").config();

const connectDB = require("./config/db");

const { reviewPullRequest } = require("./services/aiService");

const {
  getRepository,
  getPullRequest,
  getPullRequestFiles,
  getOpenPullRequests,
  createPullRequestComment,
} = require("./services/githubService");


const app = express();
app.set("trust proxy", 1);

const PORT = process.env.PORT || 5000;

function verifyGitHubWebhook(req) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  const signature = req.headers["x-hub-signature-256"];

  if (!secret || !signature || !Buffer.isBuffer(req.body)) {
    return false;
  }

  const expectedSignature =
    "sha256=" +
    crypto
      .createHmac("sha256", secret)
      .update(req.body)
      .digest("hex");

  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);

  if (receivedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(receivedBuffer, expectedBuffer);
}

// Middleware
// Middleware
// Middleware
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  require("cors")({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
  })
);

// GitHub Webhook Endpoint
// GitHub Webhook Endpoint
app.post(
  "/api/github/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const isValid = verifyGitHubWebhook(req);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    const event = req.headers["x-github-event"];
    const deliveryId = req.headers["x-github-delivery"];

    if (event !== "pull_request") {
      return res.status(200).json({
        success: true,
        message: "Event ignored",
      });
    }

    let payload;

    try {
      payload = JSON.parse(req.body.toString("utf8"));
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook payload",
      });
    }

    const supportedActions = ["opened", "reopened", "synchronize"];

    if (!supportedActions.includes(payload.action)) {
      return res.status(200).json({
        success: true,
        message: "Pull request action ignored",
      });
    }

    const owner = payload.repository?.owner?.login;
    const repo = payload.repository?.name;
    const pullNumber = payload.pull_request?.number;
    // Allow automatic reviews only for PRs created by the configured account
const pullRequestAuthor = payload.pull_request?.user?.login;

if (
  !pullRequestAuthor ||
  pullRequestAuthor.toLowerCase() !==
  process.env.GITHUB_OWNER?.toLowerCase()
) {
  return res.status(200).json({
    success: true,
    message: "Pull request author is not allowed. Event ignored.",
  });
}
    if (
  owner !== process.env.GITHUB_OWNER ||
  repo !== process.env.GITHUB_REPO
) {
  return res.status(403).json({
    success: false,
    message: "Webhook repository not allowed",
  });
}

    if (!owner || !repo || !pullNumber || !deliveryId) {
      return res.status(400).json({
        success: false,
        message: "Missing required webhook information",
      });
    }

    let webhookEvent;

    try {
      // Register the webhook delivery
      try {
        webhookEvent = await WebhookEvent.create({
          deliveryId,
          action: payload.action,
          repository: `${owner}/${repo}`,
          pullRequestNumber: pullNumber,
          status: "processing",
        });
      } catch (error) {
        if (error.code !== 11000) {
          throw error;
        }

        // Find the existing delivery
        const existingEvent = await WebhookEvent.findOne({
          deliveryId,
        });

        if (!existingEvent) {
          throw error;
        }

        // Ignore completed or currently processing deliveries
        if (existingEvent.status !== "failed") {
          return res.status(200).json({
            success: true,
            message: "Duplicate webhook delivery ignored",
          });
        }

        // Claim a failed delivery for retry
        webhookEvent = await WebhookEvent.findOneAndUpdate(
          {
            deliveryId,
            status: "failed",
          },
          {
            status: "processing",
          },
          { new: true }
        );

        if (!webhookEvent) {
          return res.status(200).json({
            success: true,
            message: "Webhook delivery is already being processed",
          });
        }
      }

      let savedReview;

      // Reuse an existing AI review when retrying
      if (webhookEvent.reviewId) {
        savedReview = await AIReview.findById(webhookEvent.reviewId);
      }

      // Generate a new review only when one does not exist
      if (!savedReview) {
        // Daily limit: maximum 10 successful automatic reviews (UTC)
const now = new Date();

const startOfDay = new Date(now);
startOfDay.setUTCHours(0, 0, 0, 0);

const startOfNextDay = new Date(startOfDay);
startOfNextDay.setUTCDate(startOfNextDay.getUTCDate() + 1);

const dailyReviewCount = await AIReview.countDocuments({
  source: "webhook",
  createdAt: {
    $gte: startOfDay,
    $lt: startOfNextDay,
  },
});

if (dailyReviewCount >= 10) {
  await WebhookEvent.findByIdAndUpdate(webhookEvent._id, {
    status: "completed",
  });

  return res.status(200).json({
    success: true,
    message: "Daily automatic AI review limit reached. Try again tomorrow.",
  });
}
        await getPullRequest(owner, repo, pullNumber);

        const files = await getPullRequestFiles(
          owner,
          repo,
          pullNumber
        );

        if (!files || files.length === 0) {
          await WebhookEvent.findByIdAndUpdate(webhookEvent._id, {
            status: "completed",
          });

          return res.status(200).json({
            success: true,
            message: "No changed files to review",
          });
        }

        const review = await reviewPullRequest(files);

        savedReview = await AIReview.create({
          repository: `${owner}/${repo}`,
          pullRequestNumber: pullNumber,
          summary: review.summary,
          issues: review.issues,
          source: "webhook",
        });

        await WebhookEvent.findByIdAndUpdate(webhookEvent._id, {
          reviewId: savedReview._id,
        });
      }

      // Prepare GitHub comment using the saved review
      const commentBody = [
        "## AI Pull Request Review",
        "",
        savedReview.summary,
        "",
        `**Issues found:** ${savedReview.issues.length}`,
        "",
        ...savedReview.issues.map(
          (issue, index) =>
            `### ${index + 1}. ${issue.title}\n` +
            `- **Severity:** ${issue.severity}\n` +
            `- **File:** ${issue.file}\n` +
            `- **Description:** ${issue.description}\n` +
            `- **Suggestion:** ${issue.suggestion}`
        ),
        "",
        "_Automated review generated by AI PR Review Agent._",
      ].join("\n");

      // Post the comment
      try {
        await createPullRequestComment(
          owner,
          repo,
          pullNumber,
          commentBody
        );

        await WebhookEvent.findByIdAndUpdate(webhookEvent._id, {
          commentStatus: "posted",
          status: "completed",
        });
      } catch (commentError) {
        await WebhookEvent.findByIdAndUpdate(webhookEvent._id, {
          commentStatus: "failed",
        });

        throw commentError;
      }

      console.log("Automatic AI review completed:", savedReview._id);

      return res.status(200).json({
        success: true,
        message: "Automatic AI review completed",
        reviewId: savedReview._id,
      });
    } catch (error) {
      console.error("Webhook AI review failed:", error.message);

      if (webhookEvent) {
        await WebhookEvent.findByIdAndUpdate(webhookEvent._id, {
          status: "failed",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Automatic AI review failed",
      });
    }
  }
);
// Parse JSON for other API routes
app.use(express.json());
// General API rate limiter

// Temporary rate-limit test endpoint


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

// Manual AI review rate limiter
const reviewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  keyGenerator: (req) => {
    const owner =
      typeof req.body?.owner === "string"
        ? req.body.owner.trim().toLowerCase()
        : "";

    const repo =
      typeof req.body?.repo === "string"
        ? req.body.repo.trim().toLowerCase()
        : "";

    if (owner && repo) {
      return `repo:${owner}/${repo}`;
    }

    return `ip:${ipKeyGenerator(req.ip)}`;
  },

  message: {
    success: false,
    message:
      "This repository has reached its AI review limit. Try again after 15 minutes.",
  },
});

// AI Pull Request Review route


app.post("/api/github/pull-request/review",
   reviewLimiter,
   async (req, res) => {
  try {
    const { owner, repo, pullNumber } = req.body;

    // Validate inputs
    if (!owner || !repo || !pullNumber) {
      return res.status(400).json({
        success: false,
        message: "Owner, repository name and PR number are required",
      });
    }
    if (
  typeof owner !== "string" ||
  typeof repo !== "string" ||
  owner.length > 39 ||
  repo.length > 100 ||
  !/^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(owner) ||
  !/^[a-zA-Z0-9._-]+$/.test(repo)
) {
  return res.status(400).json({
    success: false,
    message: "Invalid GitHub owner or repository name.",
  });
}

    const number = Number(pullNumber);

    if (!Number.isInteger(number) || number <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid Pull Request number",
      });
    }

   // Validate repository visibility
const repository = await getRepository(owner, repo);

if (repository.private) {
  return res.status(403).json({
    success: false,
    message: "Private repositories are not supported. Please use a public repository.",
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
  source: "manual",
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
// Get saved AI reviews with pagination and source filtering
app.get("/api/reviews", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 10;
    const skip = (page - 1) * limit;

    const source = req.query.source || "all";

    if (!["all", "manual", "webhook"].includes(source)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review source",
      });
    }

    const filter =
      source === "all" ? {} : { source };

    const totalReviews = await AIReview.countDocuments(filter);

    const reviews = await AIReview.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      count: reviews.length,
      totalReviews,
      currentPage: page,
      totalPages: Math.ceil(totalReviews / limit),
      source,
      reviews,
    });
  } catch (error) {
    console.error("Fetch Reviews Error:", error.message);

    return res.status(500).json({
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
// Delete a saved AI review
app.delete("/api/reviews/:id", async (req, res) => {
  if (process.env.NODE_ENV === "production") {
    return res.status(403).json({
      success: false,
      message: "Review deletion is disabled in the public application",
    });
  }

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid review ID",
  });
}
    const review = await AIReview.findByIdAndDelete(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete Review Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
});

startServer();
