const mongoose = require("mongoose");

const NINETY_DAYS_SECONDS = 90 * 24 * 60 * 60;

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    index: true,
  },
  action: {
    type: String,
    required: true,
    index: true,
  },
  ipAddress: {
    type: String,
    default: "",
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: NINETY_DAYS_SECONDS,
  },
});

module.exports = mongoose.model("AuditLog", auditLogSchema);
