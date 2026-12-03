const { z } = require("zod");
const { CONTACT_CATEGORIES } = require("../../database/models/Contact");

const updateCategorySchema = z.object({
  category: z.enum(CONTACT_CATEGORIES),
});

const updatePrioritySchema = z.object({
  priority: z.enum(["high", "medium", "low", "none"]),
});

module.exports = {
  updateCategorySchema,
  updatePrioritySchema,
};
