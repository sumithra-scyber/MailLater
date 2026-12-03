const { z } = require("zod");

const generateSchema = z.object({
  instruction: z.string().trim().min(3, "Instruction is required").max(2000),
});

const rewriteSchema = z.object({
  text: z.string().trim().min(3, "Email text is required").max(5000),
  goal: z
    .enum(["grammar", "clarity", "professionalism", "tone", "conciseness"])
    .default("clarity"),
});

const toneSchema = z.object({
  text: z.string().trim().min(3, "Email text is required").max(5000),
});

const contextGenerateSchema = z.object({
  instruction: z.string().trim().min(3, "Instruction is required").max(2000),
  contactEmail: z.string().trim().email().optional(),
});

const smartReplySchema = z.object({
  incomingText: z.string().trim().min(3, "Incoming email text is required").max(5000),
});

module.exports = {
  generateSchema,
  rewriteSchema,
  toneSchema,
  contextGenerateSchema,
  smartReplySchema,
};
