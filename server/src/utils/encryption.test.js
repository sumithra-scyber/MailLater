const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { encrypt, decrypt } = require("./encryption");

test("encrypt and decrypt round-trip preserves refresh token", () => {
  const key = crypto.randomBytes(32).toString("hex");
  const token = "1//0gExampleRefreshToken-SecretValue";

  const encrypted = encrypt(token, key);
  assert.notEqual(encrypted, token);

  const decrypted = decrypt(encrypted, key);
  assert.equal(decrypted, token);
});

test("encrypt throws when key length is invalid", () => {
  assert.throws(() => encrypt("secret", "short-key"), /64-character hex string/);
});
