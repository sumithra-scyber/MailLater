const { z } = require("zod");

const sendEmailSchema = z.object({
  to: z.string().trim().email("Valid recipient email is required"),
  subject: z.string().trim().min(1, "Subject is required").max(500),
  body: z.string().min(1, "Email body is required"),
  threadId: z.string().optional(),
  inReplyTo: z.string().optional(),
});

const draftSchema = z.object({
  to: z.string().trim().optional().default(""),
  subject: z.string().trim().optional().default(""),
  body: z.string().optional().default(""),
  gmailDraftId: z.string().optional(),
});

module.exports = {
  sendEmailSchema,
  draftSchema,
};
