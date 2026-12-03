const express = require("express");
const gmailController = require("./gmail.controller");
const { requireAuth } = require("../../middleware/authMiddleware");

const router = express.Router();

router.get("/connect", requireAuth, gmailController.connect);
router.get("/callback", gmailController.callback);
router.get("/status", requireAuth, gmailController.status);
router.post("/sync", requireAuth, gmailController.sync);
router.post("/disconnect", requireAuth, gmailController.disconnect);

module.exports = router;
