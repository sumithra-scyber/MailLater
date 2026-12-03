const app = require("./app");
const env = require("./config/env");
const { connectDatabase } = require("./database/connection");

async function startServer() {
  try {
    await connectDatabase();
    app.listen(env.port, () => {
      console.log(`MailLater server running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start MailLater server:", error);
    process.exit(1);
  }
}

startServer();
