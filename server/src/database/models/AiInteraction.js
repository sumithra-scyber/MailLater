const mongoose = require("mongoose");

const AI_CAPABILITIES = [
  "generate",
  "rewrite",
  "tone",
  "context-generate",
  "smart-reply",
];

const aiInteractionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    capability: {
      type: String,
      enum: AI_CAPABILITIES,
      required: true,
    },
    prompt: {
      type: String,
      required: true,
    },
    output: {
      type: String,
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("AiInteraction", aiInteractionSchema);
module.exports.AI_CAPABILITIES = AI_CAPABILITIES;
