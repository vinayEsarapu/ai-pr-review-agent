const mongoose = require("mongoose");

const reviewAttemptSchema = new mongoose.Schema(
  {
    repository: {
      type: String,
      required: true,
    },
    pullRequestNumber: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["failed"],
      default: "failed",
    },
    errorMessage: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ReviewAttempt", reviewAttemptSchema);