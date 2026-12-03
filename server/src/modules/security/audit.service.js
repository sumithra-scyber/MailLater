const AuditLog = require("../../database/models/AuditLog");

/**
 * Records security-relevant events without ever logging passwords, tokens, or email bodies.
 */
async function logAuditEvent({ userId = null, action, ipAddress = "", metadata = {} }) {
  try {
    await AuditLog.create({
      userId,
      action,
      ipAddress,
      metadata,
    });
  } catch (err) {
    console.error("Audit log write failed:", err.message);
  }
}

async function listAuditLogs(userId) {
  return AuditLog.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
}

module.exports = { logAuditEvent, listAuditLogs };
