
const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      required: true,
    },

    file: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    suggestion: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const aiReviewSchema = new mongoose.Schema(
  {
    repository: {
      type: String,
      required: true,
    },

    pullRequestNumber: {
      type: Number,
      required: true,
    },

    summary: {
      type: String,
      required: true,
    },

    issues: {
      type: [issueSchema],
      default: [],
    },
     source: {
    type: String,
    enum: ["manual", "webhook"],
    default: "manual",
  },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AIReview", aiReviewSchema);
