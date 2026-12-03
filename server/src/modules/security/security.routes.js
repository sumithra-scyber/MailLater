const express = require("express");
const { requireAuth } = require("../../middleware/authMiddleware");
const { scanForSensitiveData } = require("./sensitiveDataDetector");
const { listAuditLogs, logAuditEvent } = require("./audit.service");

const router = express.Router();

router.use(requireAuth);

router.post("/scan-email", async (req, res, next) => {
  try {
    const { subject = "", body = "" } = req.body || {};
    const result = scanForSensitiveData(`${subject}\n${body}`);

    if (result.hasSensitiveData) {
      await logAuditEvent({
        userId: req.userId,
        action: "sensitive_data_warning",
        ipAddress: req.ip,
        metadata: { warningTypes: result.warnings.map((w) => w.id) },
      });
    }

    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
});

router.get("/audit-logs", async (req, res, next) => {
  try {
    const logs = await listAuditLogs(req.userId);
    res.json({ success: true, logs });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
