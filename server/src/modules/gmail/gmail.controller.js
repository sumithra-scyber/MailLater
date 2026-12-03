const env = require("../../config/env");
const gmailService = require("./gmail.service");

function connect(req, res, next) {
  try {
    const authUrl = gmailService.getAuthUrl(req.userId);
    res.json({ success: true, authUrl });
  } catch (error) {
    next(error);
  }
}

async function callback(req, res, next) {
  try {
    const { code, state } = req.query;
    if (!code || !state) {
      return res.redirect(`${env.clientOrigin}/dashboard?gmail=error`);
    }

    await gmailService.handleOAuthCallback(String(code), String(state));
    return res.redirect(`${env.clientOrigin}/dashboard?gmail=connected`);
  } catch (error) {
    next(error);
  }
}

async function status(req, res, next) {
  try {
    const result = await gmailService.getConnectionStatus(req.userId);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

async function sync(req, res, next) {
  try {
    const result = await gmailService.syncRecentEmails(req.userId);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

async function disconnect(req, res, next) {
  try {
    await gmailService.disconnectGmail(req.userId);
    res.json({ success: true, message: "Gmail disconnected" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  connect,
  callback,
  status,
  sync,
  disconnect,
};
