const test = require("node:test");
const assert = require("node:assert/strict");
const { sendEmailSchema, draftSchema } = require("./emails.validation");

test("sendEmailSchema accepts valid email payload", () => {
  const result = sendEmailSchema.safeParse({
    to: "recipient@example.com",
    subject: "Hello",
    body: "Test message body",
  });
  assert.equal(result.success, true);
});

test("sendEmailSchema rejects invalid recipient email", () => {
  const result = sendEmailSchema.safeParse({
    to: "not-an-email",
    subject: "Hello",
    body: "Test",
  });
  assert.equal(result.success, false);
});

test("draftSchema allows partial fields", () => {
  const result = draftSchema.safeParse({ subject: "Work in progress" });
  assert.equal(result.success, true);
  assert.equal(result.data.to, "");
});
