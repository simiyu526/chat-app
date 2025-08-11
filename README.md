# Photo Social - Full Stack App

A mini social media application focused on photo sharing and messaging.

## Tech Stack
- Frontend: React + Vite, Tailwind CSS, Zustand, React Query, Framer Motion
- Backend: Node.js, Express.js, MongoDB + Mongoose, Socket.IO, Cloudinary
- Auth: JWT + bcrypt, optional 2FA (TOTP)

## Monorepo Structure
```
backend/
frontend/
```

## Prerequisites
- Node.js 18+
- MongoDB 6+

## Setup
1. Backend
   - Copy `backend/.env.example` to `backend/.env` and fill values
   - Install deps and start:
     ```bash
     cd backend
     npm install
     npm run dev
     ```
   - API base: `http://localhost:4000/api`

2. Frontend
   - Copy `frontend/.env.example` to `frontend/.env`
   - Install deps and start:
     ```bash
     cd frontend
     npm install
     npm run dev
     ```
   - App URL: `http://localhost:5173`

## Deployment
- Backend: Render
  - Build command: `npm install`
  - Start command: `node src/server.js`
  - Add environment variables from `.env`
- Frontend: Netlify or Vercel
  - Build command: `npm run build`
  - Publish directory: `dist`
  - Env: `VITE_API_BASE_URL` and `VITE_SOCKET_URL`

## API Overview
- Auth: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- Users: `GET /users/:id`, `PUT /users/:id`, `POST /users/:id/follow`
- Posts: `POST /posts`, `GET /posts/feed`, `GET /posts/explore`, `POST /posts/:id/like`, `POST /posts/:id/comment`, `POST /posts/:id/react`, `DELETE /posts/:id`
- Stories: `POST /stories`, `GET /stories`, `POST /stories/:id/view`
- Messages: `POST /messages`, `GET /messages/:chatId`

Extras included: 2FA, follow requests for private accounts, poll voting, basic notifications infra (socket events for DMs), blocking and reporting users.
