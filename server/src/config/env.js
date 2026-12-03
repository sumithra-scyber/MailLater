const dotenv = require("dotenv");

dotenv.config();

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  mongoUri: process.env.MONGODB_URI || "",
  sessionSecret: process.env.SESSION_SECRET || "dev-only-change-me-in-production",
  rememberMeDays: Number(process.env.SESSION_REMEMBER_DAYS) || 14,
};

module.exports = env;
