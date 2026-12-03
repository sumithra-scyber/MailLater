# MailLater

AI-Powered Email Intelligence and Relationship Management Platform.

## Overview

MailLater integrates with existing email providers (starting with Gmail) to make email management lighter, more organized, and more intelligent through:

- Email organization & hybrid storage
- Contact & relationship tracking
- Email scheduling & follow-up reminders
- AI-powered email assistance
- Security & privacy controls

## Technology Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, React Router, Axios
- **Backend**: Node.js, Express.js (Modular Monolith)
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: Session-based authentication with secure HttpOnly cookies

## Project Structure

- `client/` — React + TypeScript + Vite frontend
- `server/` — Express.js modular monolith backend

## Setup & Running

### Backend

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

### Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend runs on `http://localhost:5000`.
