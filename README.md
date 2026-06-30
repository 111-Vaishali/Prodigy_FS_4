# ChatSphere

ChatSphere is a production-ready WhatsApp-inspired real-time chat app built with React, Tailwind CSS, Express, Socket.IO, JWT authentication, MongoDB, Multer, and Cloudinary.

## Features

- Register, login, logout, refresh token, remember me, protected routes, update profile, change password
- Private and group conversations with group rename, member management, leave, and delete
- Real-time messages, typing indicators, online/offline status, last seen, delivered and seen receipts
- Attachments for images, PDFs, docs, audio, and video with Cloudinary or local fallback
- Notifications, unread counts, pinned/archive/mute conversation preferences
- Admin login support, user management, and statistics
- Dark mode, responsive WhatsApp Web style layout, loading states, toast notifications

## Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

3. Update `server/.env` with MongoDB, JWT, and Cloudinary credentials.

4. Run the app:

```bash
npm run dev
```

Client: `http://localhost:5173`

Server: `http://localhost:5050`

## Seed Data

```bash
npm run seed --prefix server
```

Seed users:

- `admin@chatsphere.dev` / `Password123!`
- `maya@chatsphere.dev` / `Password123!`
- `arjun@chatsphere.dev` / `Password123!`

## Project Structure

```text
client/
  src/
    components/ context/ hooks/ layouts/ pages/ routes/ services/ utils/
server/
  config/ controllers/ middleware/ models/ routes/ socket/ services/ uploads/ utils/
```

## Notes

- Cloudinary is used when credentials are configured. Without credentials, uploads are stored locally in `server/uploads`.
- Set `CLIENT_URL` in the server env if the frontend runs on another origin.
- The default admin account can manage users and view basic statistics.

