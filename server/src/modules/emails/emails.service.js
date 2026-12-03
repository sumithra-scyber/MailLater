const { google } = require("googleapis");
const EmailMetadata = require("../../database/models/EmailMetadata");
const { getAuthorizedClient } = require("../gmail/gmail.service");

function encodeBase64Url(str) {
  return Buffer.from(str, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function buildRawEmail({ to, subject, body, inReplyTo }) {
  const headers = [
    `To: ${to}`,
    `Subject: ${subject}`,
    "Content-Type: text/plain; charset=utf-8",
    "MIME-Version: 1.0",
  ];
  if (inReplyTo) {
    headers.push(`In-Reply-To: ${inReplyTo}`);
    headers.push(`References: ${inReplyTo}`);
  }
  return encodeBase64Url(`${headers.join("\r\n")}\r\n\r\n${body}`);
}

function extractBodyFromPayload(payload) {
  if (!payload) return "";

  if (payload.body && payload.body.data) {
    return Buffer.from(payload.body.data, "base64url").toString("utf8");
  }

  if (Array.isArray(payload.parts)) {
    const textPart = payload.parts.find((p) => p.mimeType === "text/plain");
    if (textPart && textPart.body && textPart.body.data) {
      return Buffer.from(textPart.body.data, "base64url").toString("utf8");
    }
    const htmlPart = payload.parts.find((p) => p.mimeType === "text/html");
    if (htmlPart && htmlPart.body && htmlPart.body.data) {
      return Buffer.from(htmlPart.body.data, "base64url").toString("utf8");
    }
  }

  return "";
}

async function listEmails(userId, folder = "inbox") {
  const query = { userId };
  if (folder === "inbox") {
    query.labels = "INBOX";
  } else if (folder === "sent") {
    query.labels = "SENT";
  }

  return EmailMetadata.find(query).sort({ date: -1 }).limit(50).lean();
}

async function getEmailDetail(userId, gmailMessageId) {
  const metadata = await EmailMetadata.findOne({ userId, gmailMessageId }).lean();
  const { oauth2Client } = await getAuthorizedClient(userId);
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const detail = await gmail.users.messages.get({
    userId: "me",
    id: gmailMessageId,
    format: "full",
  });

  const body = extractBodyFromPayload(detail.data.payload);

  return {
    ...(metadata || { gmailMessageId, threadId: detail.data.threadId }),
    body,
  };
}

async function sendEmail(userId, { to, subject, body, threadId, inReplyTo }) {
  const { oauth2Client, account } = await getAuthorizedClient(userId);
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const raw = buildRawEmail({ to, subject, body, inReplyTo });
  const requestBody = { raw };
  if (threadId) {
    requestBody.threadId = threadId;
  }

  const response = await gmail.users.messages.send({
    userId: "me",
    requestBody,
  });

  await EmailMetadata.findOneAndUpdate(
    { userId, gmailMessageId: response.data.id },
    {
      userId,
      gmailMessageId: response.data.id,
      threadId: response.data.threadId,
      from: account.email,
      to,
      subject,
      snippet: body.slice(0, 140),
      date: new Date(),
      isRead: true,
      labels: ["SENT"],
    },
    { upsert: true, new: true }
  );

  return {
    status: "sent",
    gmailMessageId: response.data.id,
    threadId: response.data.threadId,
  };
}

async function listDrafts(userId) {
  const { oauth2Client } = await getAuthorizedClient(userId);
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const res = await gmail.users.drafts.list({ userId: "me", maxResults: 20 });
  const drafts = res.data.drafts || [];

  const results = [];
  for (const d of drafts) {
    const detail = await gmail.users.drafts.get({
      userId: "me",
      id: d.id,
      format: "metadata",
    });
    const headers = detail.data.message?.payload?.headers || [];
    const getHeader = (name) =>
      headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || "";

    results.push({
      gmailDraftId: d.id,
      to: getHeader("To"),
      subject: getHeader("Subject") || "(No Subject)",
      snippet: detail.data.message?.snippet || "",
    });
  }

  return results;
}

async function saveDraft(userId, { to, subject, body, gmailDraftId }) {
  const { oauth2Client } = await getAuthorizedClient(userId);
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const raw = buildRawEmail({ to: to || "", subject: subject || "", body: body || "" });

  if (gmailDraftId) {
    const updated = await gmail.users.drafts.update({
      userId: "me",
      id: gmailDraftId,
      requestBody: { message: { raw } },
    });
    return { gmailDraftId: updated.data.id };
  }

  const created = await gmail.users.drafts.create({
    userId: "me",
    requestBody: { message: { raw } },
  });
  return { gmailDraftId: created.data.id };
}

async function deleteDraft(userId, gmailDraftId) {
  const { oauth2Client } = await getAuthorizedClient(userId);
  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  await gmail.users.drafts.delete({
    userId: "me",
    id: gmailDraftId,
  });
}

module.exports = {
  listEmails,
  getEmailDetail,
  sendEmail,
  listDrafts,
  saveDraft,
  deleteDraft,
};
