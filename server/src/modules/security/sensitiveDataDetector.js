const RULES = [
  {
    id: "private_key",
    label: "Private Key",
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/,
  },
  {
    id: "api_key",
    label: "API Key or Token",
    pattern: /\b(?:sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z\-_]{30,}|AKIA[0-9A-Z]{16})\b/,
  },
  {
    id: "bearer_token",
    label: "Bearer / JWT Token",
    pattern: /\bBearer\s+eyJ[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\b/,
  },
  {
    id: "password_assignment",
    label: "Password or Secret Assignment",
    pattern: /\b(?:password|passwd|secret|api_key)\s*[:=]\s*[^\s]{6,}/i,
  },
];

/**
 * Rule-based sensitive information scanner.
 * Warns users before sending emails that may contain credentials.
 */
function scanForSensitiveData(text) {
  if (!text || typeof text !== "string") {
    return { hasSensitiveData: false, warnings: [] };
  }

  const warnings = [];
  for (const rule of RULES) {
    if (rule.pattern.test(text)) {
      warnings.push({ id: rule.id, label: rule.label });
    }
  }

  return {
    hasSensitiveData: warnings.length > 0,
    warnings,
  };
}

module.exports = { scanForSensitiveData };
