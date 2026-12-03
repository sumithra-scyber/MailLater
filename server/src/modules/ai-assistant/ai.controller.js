const aiService = require("./ai.service");
const {
  generateSchema,
  rewriteSchema,
  toneSchema,
  contextGenerateSchema,
  smartReplySchema,
} = require("./ai.validation");

function validate(schema, body) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const error = new Error(parsed.error.issues[0]?.message || "Invalid input");
    error.statusCode = 400;
    throw error;
  }
  return parsed.data;
}

async function generate(req, res, next) {
  try {
    const payload = validate(generateSchema, req.body);
    const interaction = await aiService.generateEmail(req.userId, payload);
    res.json({ success: true, interaction });
  } catch (error) {
    next(error);
  }
}

async function rewrite(req, res, next) {
  try {
    const payload = validate(rewriteSchema, req.body);
    const interaction = await aiService.rewriteEmail(req.userId, payload);
    res.json({ success: true, interaction });
  } catch (error) {
    next(error);
  }
}

async function tone(req, res, next) {
  try {
    const payload = validate(toneSchema, req.body);
    const interaction = await aiService.analyzeTone(req.userId, payload);
    res.json({ success: true, interaction });
  } catch (error) {
    next(error);
  }
}

async function contextGenerate(req, res, next) {
  try {
    const payload = validate(contextGenerateSchema, req.body);
    const interaction = await aiService.contextAwareGenerate(req.userId, payload);
    res.json({ success: true, interaction });
  } catch (error) {
    next(error);
  }
}

async function smartReply(req, res, next) {
  try {
    const payload = validate(smartReplySchema, req.body);
    const interaction = await aiService.smartReplies(req.userId, payload);
    res.json({ success: true, interaction });
  } catch (error) {
    next(error);
  }
}

async function history(req, res, next) {
  try {
    const items = await aiService.listHistory(req.userId);
    res.json({ success: true, history: items });
  } catch (error) {
    next(error);
  }
}

async function removeHistory(req, res, next) {
  try {
    await aiService.deleteHistoryItem(req.userId, req.params.id);
    res.json({ success: true, message: "Interaction deleted" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  generate,
  rewrite,
  tone,
  contextGenerate,
  smartReply,
  history,
  removeHistory,
};
