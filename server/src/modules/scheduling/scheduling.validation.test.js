const test = require("node:test");
const assert = require("node:assert/strict");
const {
  scheduleEmailSchema,
  createFollowUpSchema,
  updateFollowUpStatusSchema,
} = require("./scheduling.validation");

test("scheduleEmailSchema accepts valid scheduled email", () => {
  const result = scheduleEmailSchema.safeParse({
    to: "recipient@example.com",
    subject: "Follow up",
    body: "Checking in.",
    scheduledFor: "2026-12-10T10:00:00.000Z",
  });
  assert.equal(result.success, true);
});

test("createFollowUpSchema enforces allowed thresholdDays", () => {
  const bad = createFollowUpSchema.safeParse({
    recipientEmail: "a@b.com",
    subject: "Hi",
    thresholdDays: 10,
  });
  assert.equal(bad.success, false);
});

test("updateFollowUpStatusSchema accepts resolved", () => {
  const ok = updateFollowUpStatusSchema.safeParse({ status: "resolved" });
  assert.equal(ok.success, true);
});
