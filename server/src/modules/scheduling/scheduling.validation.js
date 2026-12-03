const { z } = require("zod");

const scheduleEmailSchema = z.object({
  to: z.string().trim().email("Valid recipient email is required"),
  subject: z.string().trim().min(1, "Subject is required").max(500),
  body: z.string().min(1, "Email body is required"),
  threadId: z.string().optional(),
  scheduledFor: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Valid scheduledFor ISO date is required",
  }),
});

const createFollowUpSchema = z.object({
  recipientEmail: z.string().trim().email("Valid recipient email is required"),
  subject: z.string().trim().min(1, "Subject is required"),
  thresholdDays: z.union([z.literal(2), z.literal(3), z.literal(5), z.literal(7)]).default(3),
  gmailMessageId: z.string().optional(),
  threadId: z.string().optional(),
});

const updateFollowUpStatusSchema = z.object({
  status: z.enum(["pending", "resolved", "dismissed"]),
});

module.exports = {
  scheduleEmailSchema,
  createFollowUpSchema,
  updateFollowUpStatusSchema,
};
