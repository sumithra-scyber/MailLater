const test = require("node:test");
const assert = require("node:assert/strict");
const {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} = require("./auth.validation");

test("registerSchema accepts valid input and normalizes email", () => {
  const result = registerSchema.safeParse({
    name: "  Alex Rivera ",
    email: "Alex@Example.com",
    password: "securepassword123",
  });
  assert.equal(result.success, true);
  assert.equal(result.data.name, "Alex Rivera");
  assert.equal(result.data.email, "alex@example.com");
});

test("registerSchema rejects short password", () => {
  const result = registerSchema.safeParse({
    name: "Alex",
    email: "alex@example.com",
    password: "short",
  });
  assert.equal(result.success, false);
});

test("loginSchema defaults rememberMe to false", () => {
  const result = loginSchema.safeParse({
    email: "alex@example.com",
    password: "securepassword123",
  });
  assert.equal(result.success, true);
  assert.equal(result.data.rememberMe, false);
});

test("changePasswordSchema requires min 8 chars for newPassword", () => {
  const result = changePasswordSchema.safeParse({
    currentPassword: "oldpassword",
    newPassword: "123",
  });
  assert.equal(result.success, false);
});
