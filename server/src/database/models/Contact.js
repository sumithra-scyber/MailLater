const mongoose = require("mongoose");

const CONTACT_CATEGORIES = [
  "Recruiter",
  "Professor",
  "Client",
  "Colleague",
  "Friend",
  "Family",
  "Other",
  "Uncategorized",
];

const contactSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    category: {
      type: String,
      enum: CONTACT_CATEGORIES,
      default: "Uncategorized",
    },
    firstInteraction: {
      type: Date,
      default: Date.now,
    },
    lastInteraction: {
      type: Date,
      default: Date.now,
    },
    totalEmails: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

contactSchema.index({ userId: 1, email: 1 }, { unique: true });

module.exports = mongoose.model("Contact", contactSchema);
module.exports.CONTACT_CATEGORIES = CONTACT_CATEGORIES;
