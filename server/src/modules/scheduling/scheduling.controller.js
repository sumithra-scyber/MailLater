const schedulingService = require("./scheduling.service");
const {
  scheduleEmailSchema,
  createFollowUpSchema,
  updateFollowUpStatusSchema,
} = require("./scheduling.validation");

function validate(schema, body) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const error = new Error(parsed.error.issues[0]?.message || "Invalid input");
    error.statusCode = 400;
    throw error;
  }
  return parsed.data;
}

async function schedule(req, res, next) {
  try {
    const payload = validate(scheduleEmailSchema, req.body);
    const scheduled = await schedulingService.scheduleEmail(req.userId, payload);
    res.status(201).json({ success: true, scheduled });
  } catch (error) {
    next(error);
  }
}

async function listScheduled(req, res, next) {
  try {
    const items = await schedulingService.listScheduledEmails(req.userId);
    res.json({ success: true, scheduled: items });
  } catch (error) {
    next(error);
  }
}

async function cancel(req, res, next) {
  try {
    const item = await schedulingService.cancelScheduledEmail(req.userId, req.params.id);
    res.json({ success: true, scheduled: item });
  } catch (error) {
    next(error);
  }
}

async function sendNow(req, res, next) {
  try {
    const item = await schedulingService.sendScheduledNow(req.userId, req.params.id);
    res.json({ success: true, scheduled: item });
  } catch (error) {
    next(error);
  }
}

async function createFollowUp(req, res, next) {
  try {
    const payload = validate(createFollowUpSchema, req.body);
    const reminder = await schedulingService.createFollowUp(req.userId, payload);
    res.status(201).json({ success: true, reminder });
  } catch (error) {
    next(error);
  }
}

async function listFollowUps(req, res, next) {
  try {
    const reminders = await schedulingService.listFollowUps(req.userId);
    res.json({ success: true, reminders });
  } catch (error) {
    next(error);
  }
}

async function updateFollowUp(req, res, next) {
  try {
    const { status } = validate(updateFollowUpStatusSchema, req.body);
    const reminder = await schedulingService.updateFollowUpStatus(
      req.userId,
      req.params.id,
      status
    );
    res.json({ success: true, reminder });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  schedule,
  listScheduled,
  cancel,
  sendNow,
  createFollowUp,
  listFollowUps,
  updateFollowUp,
};
