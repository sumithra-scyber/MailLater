const { Worker } = require("bullmq");
const IORedis = require("ioredis");
const env = require("../config/env");
const { connectDatabase } = require("../database/connection");
const ScheduledEmail = require("../database/models/ScheduledEmail");
const { sendEmail } = require("../modules/emails/emails.service");

async function processScheduledEmailJob(job) {
  const { scheduledEmailId } = job.data;

  // Atomically claim the job to prevent duplicate sends
  const record = await ScheduledEmail.findOneAndUpdate(
    { _id: scheduledEmailId, status: "scheduled" },
    { status: "processing" },
    { new: true }
  );

  if (!record) {
    return;
  }

  try {
    await sendEmail(record.userId, {
      to: record.to,
      subject: record.subject,
      body: record.body,
      threadId: record.threadId || undefined,
    });

    record.status = "sent";
    record.sentAt = new Date();
    await record.save();
  } catch (error) {
    record.status = "failed";
    record.errorMessage = error.message || "Failed to send scheduled email";
    await record.save();
    throw error;
  }
}

async function startWorker() {
  if (!env.redisUrl) {
    console.error("REDIS_URL is required to run the background worker.");
    process.exit(1);
  }

  await connectDatabase();
  const connection = new IORedis(env.redisUrl, { maxRetriesPerRequest: null });

  const worker = new Worker("scheduled-emails", processScheduledEmailJob, {
    connection,
  });

  worker.on("completed", (job) => {
    console.log(`Scheduled email job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`Scheduled email job ${job?.id} failed:`, err.message);
  });

  console.log("MailLater background worker started");
}

if (require.main === module) {
  startWorker();
}

module.exports = { processScheduledEmailJob };
