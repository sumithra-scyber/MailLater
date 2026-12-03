const mongoose = require("mongoose");

const emailMetadataSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    gmailMessageId: {
      type: String,
      required: true,
    },
    threadId: {
      type: String,
      required: true,
      index: true,
    },
    from: {
      type: String,
      default: "",
    },
    to: {
      type: String,
      default: "",
    },
    subject: {
      type: String,
      default: "(No Subject)",
    },
    snippet: {
      type: String,
      default: "",
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    labels: {
      type: [String],
      default: [],
    },
    priority: {
      type: String,
      enum: ["high", "medium", "low", "none"],
      default: "none",
    },
  },
  {
    timestamps: true,
  }
);

emailMetadataSchema.index({ userId: 1, gmailMessageId: 1 }, { unique: true });

module.exports = mongoose.model("EmailMetadata", emailMetadataSchema);
