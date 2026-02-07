# Team & Project Management App

Production-quality MERN app with **three roles** (Admin, Team Lead, Team Member), real-time chat (Socket.IO), task management, and graphical progress tracking.

## Roles & Access (RBAC)

| Role        | Access |
|------------|--------|
| **Admin**  | Full access: projects, teams, users, tasks, team progress charts, Admin ↔ Team Lead private chat |
| **Team Lead** | Own team: dashboard, assign tasks to members, team progress, team chat, Admin private chat |
| **Team Member** | Own tasks only: view/update progress, team chat |

## Features

- **Auth**: JWT login; profile (edit name/username; view role, team, project)
- **Projects & Teams**: Admin creates projects and teams; assigns one Team Lead and multiple Members per team
- **Tasks**: Admin assigns to Team Leads only; Team Lead assigns to Members; Members update progress/status
- **Chat**: Team chat room (Lead + Members) with text + file upload (PDF, DOCX, images); Admin ↔ Team Lead private chat
- **Progress**: Recharts (bars, donuts); progress computed from tasks; Admin cannot edit progress directly

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Recharts, Framer Motion, Axios, Socket.IO client
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.IO, Multer (file upload)
- **Security**: JWT, bcrypt, protected routes, role middleware

## Project Structure

```
team-project-app/
├── backend/
│   ├── server.js          # Express + Socket.IO
│   ├── config/            # db, multer
│   ├── models/            # User, Project, Team, Task, Chat, Message
│   ├── routes/            # auth, users, projects, teams, tasks, chat
│   ├── middleware/        # auth, roleCheck
│   ├── uploads/           # chat files (created at runtime)
│   └── seed.js
├── frontend/
│   ├── src/
│   │   ├── pages/         # Login, Profile, Admin*, TeamLead*, User*, Chat*, Tasks
│   │   ├── components/   # Navbar, Sidebar, Charts, ProtectedRoute
│   │   ├── context/      # AuthContext
│   │   └── services/     # api, socket
│   └── vite.config.js
└── README.md
```

## Setup & Run

### Prerequisites

- Node.js 18+
- MongoDB running (e.g. `mongodb://localhost:27017`)

### 1. Backend

```bash
cd team-project-app/backend
npm install
cp .env.example .env   # optional, .env already has defaults
npm run seed           # demo data
npm run dev
```

Server runs on **http://localhost:5001**.

### 2. Frontend

```bash
cd team-project-app/frontend
npm install
npm run dev
```

App runs on **http://localhost:5173**. Vite proxies `/api`, `/uploads`, and `/socket.io` to the backend.

### 3. Demo Users (after seed)

| Role       | Email              | Password |
|-----------|--------------------|----------|
| Admin     | admin@example.com   | admin123 |
| Team Lead | lead1@example.com   | lead123  |
| Team Lead | lead2@example.com   | lead123  |
| Member    | mem1@example.com    | user123  |
| Member    | mem2@example.com    | user123  |
| Member    | mem3@example.com    | user123  |

## API Overview

- `POST /api/auth/login`, `GET /api/auth/me`
- `GET/PUT /api/users/profile`, `GET /api/users` (admin)
- `GET/POST/PUT/DELETE /api/projects` (admin)
- `GET/POST/PUT /api/teams`, `PATCH /api/teams/:id/progress`
- `GET/POST/PUT/DELETE /api/tasks`
- `GET /api/chat/team/:teamId`, `GET /api/chat/private/teamlead/:teamLeadId`, `GET /api/chat/:chatId/messages`, `POST /api/chat/:chatId/messages/file`

Socket.IO: connect with `auth: { token }`; emit `join_chat`, `send_message`; listen `new_message`.

## Notes

- Progress is calculated from task progress; Team Lead can refresh team progress via PATCH.
- File uploads in chat are stored under `backend/uploads` and served at `/uploads/:filename`.
- UI uses navy/teal/purple theme; Framer Motion for transitions; Recharts for dashboards.

Ready for presentation and viva.
"# it_policy_enforcement_system" 
