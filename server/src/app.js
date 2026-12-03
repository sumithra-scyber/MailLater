const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const env = require("./config/env");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Security headers
app.use(helmet());

// CORS configured with credentials for future session-based auth
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);

// Request body parsing with size limit
app.use(express.json({ limit: "1mb" }));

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

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
