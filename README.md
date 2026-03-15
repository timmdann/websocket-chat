# Real-Time Chat App

Full-stack real-time chat application built with React, Node.js, Socket.io, and PostgreSQL.

## Tech Stack

**Frontend:** React 19, TypeScript, Vite, Material UI, Socket.io-client
**Backend:** Node.js, Express, Socket.io, Prisma ORM, PostgreSQL, JWT, Passport (Google OAuth2)

## Getting Started

### 1. Configure the backend

```bash
cd backend
cp .env.example .env   # or create .env manually (see below)
npm install
```

Create `backend/.env` (copy from `backend/.env.example`):

```env
PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/chatapp"
JWT_SECRET=your_super_secret_key_at_least_32_characters_long
SESSION_SECRET=your_session_secret_16chars
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:3000

# Google OAuth2 (optional — only required for Google Sign-In)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

> **Note:** `JWT_SECRET` must be at least 32 characters. The app will refuse to start if any required variable is missing.

### 2. Set up the database

```bash
# Inside backend/
npx prisma migrate deploy   # apply existing migrations
npx prisma generate         # generate Prisma client
```

### 3. Start the backend

```bash
# Inside backend/
npm run dev
```

Server starts at **http://localhost:3000**

### 4. Configure and start the frontend

```bash
cd ../frontend
cp .env.example .env        # VITE_API_URL=http://localhost:3000
npm install
npm run dev
```

Frontend starts at **http://localhost:5173**

---

## Features

- Real-time messaging via WebSocket (Socket.io)
- Login with username/password or Google OAuth2
- User avatars (RoboHash)
- Message history on connect
- 15-second cooldown between messages (200-character limit)
- Admin panel: ban/unban and mute/unmute users
- Responsive UI — mobile-friendly with collapsible sidebar

## Project Structure

```
TestTask/
├── backend/
│   ├── src/
│   │   ├── index.ts          # Express + Socket.io server entry
│   │   ├── routes/           # REST API routes (auth)
│   │   ├── controllers/      # Route handlers
│   │   ├── services/         # Business logic
│   │   ├── sockets/          # Socket.io event handlers
│   │   ├── repositories/     # Prisma DB access
│   │   ├── middleware/       # Auth middleware
│   │   └── validators/       # Input validation
│   └── prisma/
│       └── schema.prisma     # DB schema (User, Message)
│
└── frontend/
    └── src/
        ├── pages/            # LoginPage, ChatPage, AuthCallbackPage
        ├── components/       # ChatMessages, ChatInput, ChatSidebar
        ├── store/            # Auth state (localStorage)
        ├── services/         # Socket.io client
        ├── api/              # HTTP API calls
        └── utils/            # Gravatar / avatar helpers
```

## Google OAuth2 Setup (optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project and enable the **Google+ API**
3. Create OAuth 2.0 credentials (Web application type)
4. Add `http://localhost:3000/auth/google/callback` as an authorized redirect URI
5. Copy the Client ID and Client Secret into `backend/.env`
