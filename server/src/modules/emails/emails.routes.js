const express = require("express");
const rateLimit = require("express-rate-limit");
const emailsController = require("./emails.controller");
const { requireAuth } = require("../../middleware/authMiddleware");

const router = express.Router();

const sendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Email sending rate limit reached. Please try again later.",
  },
});

router.use(requireAuth);

router.get("/", emailsController.list);
router.get("/drafts/list", emailsController.drafts);
router.post("/drafts", emailsController.saveDraft);
router.delete("/drafts/:draftId", emailsController.removeDraft);
router.post("/send", sendLimiter, emailsController.send);
router.get("/:id", emailsController.detail);

module.exports = router;
