const test = require("node:test");
const assert = require("node:assert/strict");
const { scanForSensitiveData } = require("./sensitiveDataDetector");

test("scanForSensitiveData detects private key and API key", () => {
  const res = scanForSensitiveData(
    "Here is my key: -----BEGIN RSA PRIVATE KEY----- and sk-1234567890abcdefghij1234"
  );
  assert.equal(res.hasSensitiveData, true);
  assert.equal(res.warnings.length, 2);
});

test("scanForSensitiveData detects password assignment", () => {
  const res = scanForSensitiveData("My password: SuperSecretPassword123");
  assert.equal(res.hasSensitiveData, true);
  assert.equal(res.warnings[0].id, "password_assignment");
});

test("scanForSensitiveData returns false for normal email text", () => {
  const res = scanForSensitiveData("Hi team, let's meet at 3pm tomorrow.");
  assert.equal(res.hasSensitiveData, false);
  assert.equal(res.warnings.length, 0);
});
