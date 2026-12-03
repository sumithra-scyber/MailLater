const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const env = require("./config/env");
const authRoutes = require("./modules/authentication/auth.routes");
const gmailRoutes = require("./modules/gmail/gmail.routes");
const emailRoutes = require("./modules/emails/emails.routes");
const contactRoutes = require("./modules/contacts/contacts.routes");
const schedulingRoutes = require("./modules/scheduling/scheduling.routes");
const aiRoutes = require("./modules/ai-assistant/ai.routes");
const securityRoutes = require("./modules/security/security.routes");
const { requireAuth } = require("./middleware/authMiddleware");
const EmailMetadata = require("./database/models/EmailMetadata");
const FollowUpReminder = require("./database/models/FollowUpReminder");
const ScheduledEmail = require("./database/models/ScheduledEmail");
const AuditLog = require("./database/models/AuditLog");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Security headers
app.use(helmet());

// CORS configured with credentials for session-based auth
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);

// Request body parsing with size limit
app.use(express.json({ limit: "1mb" }));

// Server-side session middleware
const sessionOptions = {
  name: "maillater.sid",
  secret: env.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: env.nodeEnv === "production",
  },
};

if (env.mongoUri) {
  sessionOptions.store = MongoStore.create({
    mongoUrl: env.mongoUri,
    collectionName: "sessions",
  });
}

app.use(session(sessionOptions));

app.get("/", (req, res) => {
  res.send("Welcome to the MailLater backend!");
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "MailLater API is running!",
    project: "MailLater",
    environment: env.nodeEnv,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/gmail", gmailRoutes);
app.use("/api/emails", emailRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/scheduling", schedulingRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/security", securityRoutes);

app.get("/api/dashboard/summary", requireAuth, async (req, res, next) => {
  try {
    const userId = req.userId;
    const now = new Date();
    const [importantEmails, awaitingResponses, overdueFollowUps, upcomingScheduled, recentActivity] =
      await Promise.all([
        EmailMetadata.countDocuments({ userId, priority: "high" }),
        FollowUpReminder.countDocuments({ userId, status: "pending" }),
        FollowUpReminder.countDocuments({ userId, status: "pending", dueAt: { $lt: now } }),
        ScheduledEmail.countDocuments({ userId, status: "scheduled" }),
        AuditLog.find({ userId }).sort({ createdAt: -1 }).limit(5).lean(),
      ]);

    res.json({
      success: true,
      summary: {
        importantEmails,
        awaitingResponses,
        overdueFollowUps,
        upcomingScheduled,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
