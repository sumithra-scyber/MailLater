# MailLater Architecture

## System Architecture

MailLater uses a **Modular Monolith** architecture: a single deployable Express.js backend organized into seven logical modules, paired with a React + TypeScript SPA frontend.

### Logical Modules (Backend)

1. **Authentication** (`server/src/modules/authentication/`) — User registration, login, logout, sessions, password reset.
2. **Gmail Integration** (`server/src/modules/gmail/`) — Google OAuth 2.0, token encryption, Gmail API sync.
3. **Email Management** (`server/src/modules/emails/`) — Inbox, sent, drafts, compose, reply, forward.
4. **Contact & Relationship Management** (`server/src/modules/contacts/`) — Auto-created contacts, categories, timelines, awaiting/overdue tracking.
5. **Scheduling & Follow-ups** (`server/src/modules/scheduling/`) — Scheduled emails (Redis + BullMQ), follow-up reminders.
6. **AI Email Assistant** (`server/src/modules/ai-assistant/`) — LLM provider abstraction, context retrieval, 5 core AI capabilities.
7. **Security & Privacy** (`server/src/modules/security/`) — Rate limiting, sensitive data detection, audit logging, prompt-injection safeguards.

### Layering

- **Routes** -> **Controllers** -> **Services** -> **Models / External Integrations**
- Controllers handle HTTP request/response only; business logic lives in Services.

## Data Storage Strategy

- **MongoDB**: User accounts, server-side sessions, email metadata, scheduled emails, contacts, follow-up reminders, AI interaction history, encrypted Gmail refresh tokens, audit logs.
- **Gmail**: Source of truth for full incoming email bodies, attachments, and provider-side drafts.

## Security Architecture

- `helmet` security headers, `cors` with `credentials: true`, JSON body size limits (`1mb`).
- Centralized error handling that hides stack traces in production.
- Strict user-level data isolation (`userId` derived from authenticated session).
