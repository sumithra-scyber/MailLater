const express = require("express");
const rateLimit = require("express-rate-limit");
const aiController = require("./ai.controller");
const { requireAuth } = require("../../middleware/authMiddleware");

const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "AI request quota reached. Please try again later.",
  },
});

router.use(requireAuth);

router.post("/generate", aiLimiter, aiController.generate);
router.post("/rewrite", aiLimiter, aiController.rewrite);
router.post("/tone", aiLimiter, aiController.tone);
router.post("/context-generate", aiLimiter, aiController.contextGenerate);
router.post("/smart-reply", aiLimiter, aiController.smartReply);
router.get("/history", aiController.history);
router.delete("/history/:id", aiController.removeHistory);

module.exports = router;
