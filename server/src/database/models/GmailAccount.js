const mongoose = require("mongoose");

const gmailAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    encryptedRefreshToken: {
      type: String,
      required: true,
    },
    scope: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["connected", "revoked", "disconnected"],
      default: "connected",
    },
    lastSyncedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("GmailAccount", gmailAccountSchema);
