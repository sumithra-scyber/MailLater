const Contact = require("../../database/models/Contact");
const EmailMetadata = require("../../database/models/EmailMetadata");

function parseAddress(raw) {
  if (!raw) return null;
  const match = raw.match(/^(?:"?([^"]*)"?\s)?<?([^<>@\s]+@[^<>@\s]+)>?$/);
  if (!match) return null;
  return {
    name: (match[1] || "").trim(),
    email: match[2].trim().toLowerCase(),
  };
}

async function syncContactsFromEmails(userId) {
  const emails = await EmailMetadata.find({ userId }).lean();
  const map = new Map();

  for (const email of emails) {
    const candidates = [parseAddress(email.from), parseAddress(email.to)].filter(Boolean);
    const emailDate = email.date ? new Date(email.date) : new Date();

    for (const person of candidates) {
      const existing = map.get(person.email) || {
        name: person.name,
        email: person.email,
        firstInteraction: emailDate,
        lastInteraction: emailDate,
        totalEmails: 0,
      };

      if (!existing.name && person.name) {
        existing.name = person.name;
      }
      if (emailDate < existing.firstInteraction) {
        existing.firstInteraction = emailDate;
      }
      if (emailDate > existing.lastInteraction) {
        existing.lastInteraction = emailDate;
      }
      existing.totalEmails += 1;
      map.set(person.email, existing);
    }
  }

  let upserted = 0;
  for (const entry of map.values()) {
    await Contact.findOneAndUpdate(
      { userId, email: entry.email },
      {
        $set: {
          lastInteraction: entry.lastInteraction,
          totalEmails: entry.totalEmails,
        },
        $setOnInsert: {
          userId,
          email: entry.email,
          name: entry.name || entry.email,
          firstInteraction: entry.firstInteraction,
        },
      },
      { upsert: true, new: true }
    );
    upserted += 1;
  }

  return { syncedContacts: upserted };
}

async function listContacts(userId) {
  return Contact.find({ userId }).sort({ lastInteraction: -1 }).lean();
}

async function getContactTimeline(userId, contactId) {
  const contact = await Contact.findOne({ _id: contactId, userId }).lean();
  if (!contact) {
    const error = new Error("Contact not found");
    error.statusCode = 404;
    throw error;
  }

  const escaped = contact.email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "i");

  const emails = await EmailMetadata.find({
    userId,
    $or: [{ from: regex }, { to: regex }],
  })
    .sort({ date: -1 })
    .limit(50)
    .lean();

  return { contact, emails };
}

async function updateContactCategory(userId, contactId, category) {
  const updated = await Contact.findOneAndUpdate(
    { _id: contactId, userId },
    { category },
    { new: true }
  ).lean();

  if (!updated) {
    const error = new Error("Contact not found");
    error.statusCode = 404;
    throw error;
  }

  return updated;
}

async function updateEmailPriority(userId, gmailMessageId, priority) {
  const updated = await EmailMetadata.findOneAndUpdate(
    { userId, gmailMessageId },
    { priority },
    { new: true }
  ).lean();

  if (!updated) {
    const error = new Error("Email not found");
    error.statusCode = 404;
    throw error;
  }

  return updated;
}

module.exports = {
  syncContactsFromEmails,
  listContacts,
  getContactTimeline,
  updateContactCategory,
  updateEmailPriority,
};
