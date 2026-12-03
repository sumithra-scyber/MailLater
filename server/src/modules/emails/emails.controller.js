const emailsService = require("./emails.service");
const { logAuditEvent } = require("../security/audit.service");
const { sendEmailSchema, draftSchema } = require("./emails.validation");

function validate(schema, body) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const error = new Error(parsed.error.issues[0]?.message || "Invalid input");
    error.statusCode = 400;
    throw error;
  }
  return parsed.data;
}

async function list(req, res, next) {
  try {
    const folder = String(req.query.folder || "inbox").toLowerCase();
    const emails = await emailsService.listEmails(req.userId, folder);
    res.json({ success: true, emails });
  } catch (error) {
    next(error);
  }
}

async function detail(req, res, next) {
  try {
    const email = await emailsService.getEmailDetail(req.userId, req.params.id);
    res.json({ success: true, email });
  } catch (error) {
    next(error);
  }
}

async function send(req, res, next) {
  try {
    const payload = validate(sendEmailSchema, req.body);
    const result = await emailsService.sendEmail(req.userId, payload);
    logAuditEvent({
      userId: req.userId,
      action: "email_send",
      ipAddress: req.ip,
      metadata: { gmailMessageId: result.gmailMessageId },
    });
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

async function drafts(req, res, next) {
  try {
    const listResult = await emailsService.listDrafts(req.userId);
    res.json({ success: true, drafts: listResult });
  } catch (error) {
    next(error);
  }
}

async function saveDraft(req, res, next) {
  try {
    const payload = validate(draftSchema, req.body);
    const result = await emailsService.saveDraft(req.userId, payload);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

async function removeDraft(req, res, next) {
  try {
    await emailsService.deleteDraft(req.userId, req.params.draftId);
    res.json({ success: true, message: "Draft deleted" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  list,
  detail,
  send,
  drafts,
  saveDraft,
  removeDraft,
};
