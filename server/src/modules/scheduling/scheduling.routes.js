const express = require("express");
const schedulingController = require("./scheduling.controller");
const { requireAuth } = require("../../middleware/authMiddleware");

const router = express.Router();

router.use(requireAuth);

router.get("/emails", schedulingController.listScheduled);
router.post("/emails", schedulingController.schedule);
router.post("/emails/:id/cancel", schedulingController.cancel);
router.post("/emails/:id/send-now", schedulingController.sendNow);

router.get("/follow-ups", schedulingController.listFollowUps);
router.post("/follow-ups", schedulingController.createFollowUp);
router.patch("/follow-ups/:id", schedulingController.updateFollowUp);

module.exports = router;
