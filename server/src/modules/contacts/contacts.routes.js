const express = require("express");
const contactsController = require("./contacts.controller");
const { requireAuth } = require("../../middleware/authMiddleware");

const router = express.Router();

router.use(requireAuth);

router.get("/", contactsController.list);
router.post("/sync", contactsController.sync);
router.get("/:id/timeline", contactsController.timeline);
router.patch("/:id/category", contactsController.updateCategory);
router.patch("/email-priority/:id", contactsController.updatePriority);

module.exports = router;
