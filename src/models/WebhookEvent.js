const mongoose = require("mongoose");

const webhookEventSchema = new mongoose.Schema(
  {
    deliveryId: {
      type: String,
      required: true,
      unique: true,
    },
    action: {
      type: String,
      required: true,
    },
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
      enum: ["processing", "completed", "failed"],
      default: "processing",
    },
    commentStatus: {
  type: String,
  enum: ["pending", "posted", "failed"],
  default: "pending",
},
reviewId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "AIReview",
  default: null,
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("WebhookEvent", webhookEventSchema);