const env = require("../../config/env");

/**
 * Provider abstraction for external LLM APIs.
 * Uses OpenAI-compatible chat completions endpoint via standard fetch.
 */
async function callLlm({ systemPrompt, userPrompt }) {
  if (!env.llmApiKey) {
    const error = new Error("LLM_API_KEY is not configured on the server");
    error.statusCode = 503;
    throw error;
  }

  const response = await fetch(`${env.llmBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.llmApiKey}`,
    },
    body: JSON.stringify({
      model: env.llmModel,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    const error = new Error(`LLM provider returned status ${response.status}`);
    error.statusCode = 502;
    throw error;
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    const error = new Error("Empty response from LLM provider");
    error.statusCode = 502;
    throw error;
  }

  return content.trim();
}

module.exports = { callLlm };
