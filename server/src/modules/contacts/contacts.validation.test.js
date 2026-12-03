const test = require("node:test");
const assert = require("node:assert/strict");
const {
  updateCategorySchema,
  updatePrioritySchema,
} = require("./contacts.validation");

test("updateCategorySchema accepts valid contact category", () => {
  const result = updateCategorySchema.safeParse({ category: "Recruiter" });
  assert.equal(result.success, true);
});

test("updateCategorySchema rejects unknown category", () => {
  const result = updateCategorySchema.safeParse({ category: "VIP" });
  assert.equal(result.success, false);
});

test("updatePrioritySchema accepts valid email priority", () => {
  const result = updatePrioritySchema.safeParse({ priority: "high" });
  assert.equal(result.success, true);
});
