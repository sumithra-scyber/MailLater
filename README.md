# MailLater

AI-Powered Email Intelligence and Relationship Management Platform.

## Features

- **Authentication**: Session-based auth with HttpOnly cookies, Remember Me, and rate limiting.
- **Gmail Integration**: Google OAuth 2.0, AES-256-GCM encrypted refresh tokens, 90-day metadata sync.
- **Email Management**: Inbox, Sent, Drafts, Compose, Reply, Forward, and on-demand body fetching.
- **Contact & Relationship Management**: Auto-synced contacts, categories, communication timeline, and email priority.
- **Scheduling & Follow-ups**: Scheduled emails via MongoDB + BullMQ/Redis worker, and follow-up reminders.
- **AI Email Assistant**: 5 capabilities (Generate, Rewrite, Tone Analysis, Context-Aware, Smart Reply) with prompt-injection safeguards.
- **Security & Privacy**: Pre-send sensitive data detection, 90-day TTL audit logging, and strict `userId` isolation.

## Setup & Running

### 1. Backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### 2. Background Worker (for Scheduled Emails)

```bash
cd server
npm run worker
```

### 3. Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

## Testing

```bash
# Backend unit tests
cd server && npm test

# Frontend type-check & production build
cd client && npx tsc --noEmit && npm run build
```
