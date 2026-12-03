const contactsService = require("./contacts.service");
const {
  updateCategorySchema,
  updatePrioritySchema,
} = require("./contacts.validation");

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
    const contacts = await contactsService.listContacts(req.userId);
    res.json({ success: true, contacts });
  } catch (error) {
    next(error);
  }
}

async function sync(req, res, next) {
  try {
    const result = await contactsService.syncContactsFromEmails(req.userId);
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
}

async function timeline(req, res, next) {
  try {
    const data = await contactsService.getContactTimeline(req.userId, req.params.id);
    res.json({ success: true, ...data });
  } catch (error) {
    next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const { category } = validate(updateCategorySchema, req.body);
    const contact = await contactsService.updateContactCategory(
      req.userId,
      req.params.id,
      category
    );
    res.json({ success: true, contact });
  } catch (error) {
    next(error);
  }
}

async function updatePriority(req, res, next) {
  try {
    const { priority } = validate(updatePrioritySchema, req.body);
    const email = await contactsService.updateEmailPriority(
      req.userId,
      req.params.id,
      priority
    );
    res.json({ success: true, email });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  list,
  sync,
  timeline,
  updateCategory,
  updatePriority,
};
