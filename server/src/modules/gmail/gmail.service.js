const { google } = require("googleapis");
const env = require("../../config/env");
const GmailAccount = require("../../database/models/GmailAccount");
const EmailMetadata = require("../../database/models/EmailMetadata");
const { encrypt, decrypt } = require("../../utils/encryption");

const GMAIL_SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/gmail.compose",
  "https://www.googleapis.com/auth/userinfo.email",
];

function createOAuthClient() {
  if (!env.googleClientId || !env.googleClientSecret) {
    const error = new Error("Google OAuth credentials are not configured");
    error.statusCode = 500;
    throw error;
  }

  return new google.auth.OAuth2(
    env.googleClientId,
    env.googleClientSecret,
    env.googleRedirectUri
  );
}

function getAuthUrl(userId) {
  const oauth2Client = createOAuthClient();
  const state = Buffer.from(JSON.stringify({ userId })).toString("base64url");

  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: GMAIL_SCOPES,
    state,
  });
}

async function handleOAuthCallback(code, state) {
  const oauth2Client = createOAuthClient();

  let userId;
  try {
    const parsed = JSON.parse(Buffer.from(state, "base64url").toString("utf8"));
    userId = parsed.userId;
  } catch {
    const error = new Error("Invalid OAuth state parameter");
    error.statusCode = 400;
    throw error;
  }

  const { tokens } = await oauth2Client.getToken(code);
  if (!tokens.refresh_token) {
    const error = new Error(
      "No refresh token returned by Google. Please revoke app access and reconnect."
    );
    error.statusCode = 400;
    throw error;
  }

  oauth2Client.setCredentials(tokens);
  const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
  const { data: userInfo } = await oauth2.userinfo.get();

  const encryptedRefreshToken = encrypt(tokens.refresh_token);

  await GmailAccount.findOneAndUpdate(
    { userId },
    {
      userId,
      email: userInfo.email,
      encryptedRefreshToken,
      scope: tokens.scope || GMAIL_SCOPES.join(" "),
      status: "connected",
    },
    { upsert: true, new: true }
  );

  return { userId, email: userInfo.email };
}

async function getAuthorizedClient(userId) {
  const account = await GmailAccount.findOne({ userId, status: "connected" });
  if (!account) {
    const error = new Error("Gmail account is not connected");
    error.statusCode = 400;
    throw error;
  }

  const oauth2Client = createOAuthClient();
  const refreshToken = decrypt(account.encryptedRefreshToken);
  oauth2Client.setCredentials({ refresh_token: refreshToken });

  return { oauth2Client, account };
}

function extractHeader(headers, name) {
  const found = (headers || []).find(
    (h) => h.name && h.name.toLowerCase() === name.toLowerCase()
  );
  return found ? found.value : "";
}

/**
 * Synchronizes metadata for the latest 90 days of emails from Gmail.
 * Full email bodies and attachments remain in Gmail and are fetched on demand.
 */
async function syncRecentEmails(userId, maxResults = 50) {
  const { oauth2Client, account } = await getAuthorizedClient(userId);
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const listResponse = await gmail.users.messages.list({
    userId: "me",
    q: "newer_than:90d",
    maxResults,
  });

  const messages = listResponse.data.messages || [];
  let syncedCount = 0;

  for (const msg of messages) {
    const detail = await gmail.users.messages.get({
      userId: "me",
      id: msg.id,
      format: "metadata",
      metadataHeaders: ["From", "To", "Subject", "Date"],
    });

    const payload = detail.data.payload || {};
    const headers = payload.headers || [];
    const labelIds = detail.data.labelIds || [];

    await EmailMetadata.findOneAndUpdate(
      { userId, gmailMessageId: msg.id },
      {
        userId,
        gmailMessageId: msg.id,
        threadId: detail.data.threadId,
        from: extractHeader(headers, "From"),
        to: extractHeader(headers, "To"),
        subject: extractHeader(headers, "Subject") || "(No Subject)",
        snippet: detail.data.snippet || "",
        date: detail.data.internalDate
          ? new Date(Number(detail.data.internalDate))
          : new Date(),
        isRead: !labelIds.includes("UNREAD"),
        labels: labelIds,
      },
      { upsert: true, new: true }
    );
    syncedCount += 1;
  }

  account.lastSyncedAt = new Date();
  await account.save();

  return { syncedCount, lastSyncedAt: account.lastSyncedAt };
}

async function getConnectionStatus(userId) {
  const account = await GmailAccount.findOne({ userId });
  if (!account || account.status !== "connected") {
    return { connected: false, email: null, lastSyncedAt: null };
  }

  return {
    connected: true,
    email: account.email,
    lastSyncedAt: account.lastSyncedAt,
  };
}

async function disconnectGmail(userId) {
  const account = await GmailAccount.findOne({ userId });
  if (!account) {
    return;
  }

  try {
    const oauth2Client = createOAuthClient();
    const refreshToken = decrypt(account.encryptedRefreshToken);
    await oauth2Client.revokeToken(refreshToken);
  } catch {
    // Proceed with local disconnection even if Google token was already revoked
  }

  await GmailAccount.deleteOne({ userId });
}

module.exports = {
  getAuthUrl,
  handleOAuthCallback,
  getAuthorizedClient,
  syncRecentEmails,
  getConnectionStatus,
  disconnectGmail,
};
