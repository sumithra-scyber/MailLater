const mongoose = require("mongoose");
const env = require("../config/env");

/**
 * Connect to MongoDB if MONGODB_URI is configured.
 * Allows the server to start in Phase 1 even before a local/Atlas DB is provisioned.
 */
async function connectDatabase() {
  if (!env.mongoUri) {
    console.warn("MONGODB_URI is not set. Skipping database connection.");
    return false;
  }

  await mongoose.connect(env.mongoUri);
  console.log("Connected to MongoDB");
  return true;
}

module.exports = { connectDatabase };
