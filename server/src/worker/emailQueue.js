const { Queue } = require("bullmq");
const IORedis = require("ioredis");
const env = require("../config/env");

let queueInstance = null;

function getEmailQueue() {
  if (!env.redisUrl) {
    return null;
  }

  if (!queueInstance) {
    const connection = new IORedis(env.redisUrl, { maxRetriesPerRequest: null });
    queueInstance = new Queue("scheduled-emails", { connection });
  }

  return queueInstance;
}

async function enqueueScheduledEmail(scheduledEmailId, scheduledFor) {
  const queue = getEmailQueue();
  if (!queue) {
    return false;
  }

  const delay = Math.max(0, new Date(scheduledFor).getTime() - Date.now());
  await queue.add(
    "send-scheduled-email",
    { scheduledEmailId: scheduledEmailId.toString() },
    {
      jobId: `scheduled-${scheduledEmailId.toString()}`,
      delay,
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 },
      removeOnComplete: true,
    }
  );
  return true;
}

module.exports = { getEmailQueue, enqueueScheduledEmail };
