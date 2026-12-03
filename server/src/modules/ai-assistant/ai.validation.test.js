const test = require("node:test");
const assert = require("node:assert/strict");
const {
  generateSchema,
  rewriteSchema,
  toneSchema,
  contextGenerateSchema,
  smartReplySchema,
} = require("./ai.validation");

test("generateSchema requires instruction", () => {
  assert.equal(generateSchema.safeParse({ instruction: "Write a thank you note" }).success, true);
  assert.equal(generateSchema.safeParse({ instruction: "hi" }).success, false);
});

test("rewriteSchema defaults goal to clarity", () => {
  const res = rewriteSchema.safeParse({ text: "Please send me the file asap." });
  assert.equal(res.success, true);
  assert.equal(res.data.goal, "clarity");
});

test("toneSchema, contextGenerateSchema, smartReplySchema validate inputs", () => {
  assert.equal(toneSchema.safeParse({ text: "Hello there" }).success, true);
  assert.equal(
    contextGenerateSchema.safeParse({ instruction: "Follow up on project" }).success,
    true
  );
  assert.equal(
    smartReplySchema.safeParse({ incomingText: "Can we meet tomorrow?" }).success,
    true
  );
});
