const ScheduledEmail = require("../../database/models/ScheduledEmail");
const FollowUpReminder = require("../../database/models/FollowUpReminder");
const { enqueueScheduledEmail } = require("../../worker/emailQueue");
const { sendEmail } = require("../emails/emails.service");

async function scheduleEmail(userId, { to, subject, body, threadId, scheduledFor }) {
  const record = await ScheduledEmail.create({
    userId,
    to,
    subject,
    body,
    threadId: threadId || null,
    scheduledFor: new Date(scheduledFor),
    status: "scheduled",
  });

  await enqueueScheduledEmail(record._id, record.scheduledFor);
  return record;
}

async function listScheduledEmails(userId) {
  return ScheduledEmail.find({ userId }).sort({ scheduledFor: 1 }).lean();
}

async function cancelScheduledEmail(userId, id) {
  const updated = await ScheduledEmail.findOneAndUpdate(
    { _id: id, userId, status: "scheduled" },
    { status: "cancelled" },
    { new: true }
  ).lean();

  if (!updated) {
    const error = new Error("Scheduled email not found or cannot be cancelled");
    error.statusCode = 404;
    throw error;
  }

  return updated;
}

async function sendScheduledNow(userId, id) {
  const record = await ScheduledEmail.findOneAndUpdate(
    { _id: id, userId, status: "scheduled" },
    { status: "processing" },
    { new: true }
  );

  if (!record) {
    const error = new Error("Scheduled email not found or already processed");
    error.statusCode = 404;
    throw error;
  }

  try {
    await sendEmail(userId, {
      to: record.to,
      subject: record.subject,
      body: record.body,
      threadId: record.threadId || undefined,
    });
    record.status = "sent";
    record.sentAt = new Date();
    await record.save();
    return record;
  } catch (error) {
    record.status = "failed";
    record.errorMessage = error.message || "Failed to send";
    await record.save();
    throw error;
  }
}

async function createFollowUp(userId, { recipientEmail, subject, thresholdDays, gmailMessageId, threadId }) {
  const dueAt = new Date(Date.now() + thresholdDays * 24 * 60 * 60 * 1000);
  return FollowUpReminder.create({
    userId,
    recipientEmail,
    subject,
    thresholdDays,
    gmailMessageId: gmailMessageId || null,
    threadId: threadId || null,
    dueAt,
    status: "pending",
  });
}

async function listFollowUps(userId) {
  return FollowUpReminder.find({ userId }).sort({ dueAt: 1 }).lean();
}

async function updateFollowUpStatus(userId, id, status) {
  const updated = await FollowUpReminder.findOneAndUpdate(
    { _id: id, userId },
    { status },
    { new: true }
  ).lean();

  if (!updated) {
    const error = new Error("Follow-up reminder not found");
    error.statusCode = 404;
    throw error;
  }

  return updated;
}

module.exports = {
  scheduleEmail,
  listScheduledEmails,
  cancelScheduledEmail,
  sendScheduledNow,
  createFollowUp,
  listFollowUps,
  updateFollowUpStatus,
};
