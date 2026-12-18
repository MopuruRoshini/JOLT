# JOLT — Work Smarter. Live Better.

**JOLT** is a full-stack MERN (MongoDB, Express.js, React, Node.js) productivity platform combining a dreamy purple-to-pink sunset 3D workspace (React Three Fiber, Three.js, Framer Motion, Lavender Glassmorphism) with a secured, database-backed task intelligence engine.

---

## Live Deployment

- **Frontend:** https://jolt-silk.vercel.app
- **Backend:** https://jolt-api-tsdo.onrender.com
- **API Health:** https://jolt-api-tsdo.onrender.com/api/health
- **GitHub:** https://github.com/MopuruRoshini/JOLT


## Table of Contents

- [Problem Statement](#problem-statement)
- [Solution](#solution)
- [Visual Identity & 3D Environment](#visual-identity--3d-environment)
- [Features](#features)
- [Technologies](#technologies)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Database Setup & Schema](#database-setup--schema)
- [Environment Variables](#environment-variables)
- [Installation & Execution](#installation--execution)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Screenshots](#screenshots)
- [Demonstration Instructions](#demonstration-instructions)
- [Known Limitations](#known-limitations)
- [Code0 Usage Experience](#code0-usage-experience)

---

## Problem Statement

Most productivity applications force users into sterile spreadsheets or generic templates that make daily planning feel mechanical. Conversely, visual concept demos often lack genuine backend persistence, validation, and security. Users need an inspiring workspace where rich 3D visual craft and real-time MongoDB task intelligence work seamlessly together.

## Solution

**JOLT** delivers an atmospheric purple-pink sunset workspace built over a modular, security-hardened MERN architecture:

- **Dreamy 3D Sunset Studio:** A React Three Fiber + Three.js 3D environment featuring a procedural sleeping cat with breathing animation, floating JOLT laptop, swaying indoor plants, floating glass panels, and soft sunset lighting alongside a cursor-reactive 3D translucent lavender dashboard.
- **Cohesive Lavender Glass Application:** Every internal page—Overview, My Tasks, Kanban Board, Calendar, Analytics, and Profile—shares translucent lavender glassmorphism, soft shadows, rounded surfaces, and theme switching (`Sunset Dusk` / `Lavender Daylight`).
- **Real MongoDB Persistence:** Every task, Kanban transition, deadline, activity entry, and analytics calculation reads and writes to MongoDB with strict user-scoped authorization.

---

## Visual Identity & 3D Environment

- **Brand & Tagline:** `JOLT` — *"Work Smarter. Live Better."*
- **Palette:**
  - Deep violet: `#291052`
  - Royal purple: `#6735D8`
  - Electric violet: `#9748F5`
  - Soft lavender: `#D9B8FF`
  - Blush pink: `#F5A4D4`
  - Sunset peach: `#FFB7A3`
  - Warm light pink: `#FFE0E9`
  - White: `#FFFFFF`
- **3D Elements (`JoltStudioScene3D.jsx`):** Procedural sleeping cat on a blush cushion, floating laptop with glowing JOLT screen, swaying indoor plants, floating translucent geometric objects, and animated sunset lighting (with WebGL fallback and `prefers-reduced-motion` support).

---

## Features

- **Landing Experience:** Glass navigation bar (`Home`, `Features`, `About`, `Pricing`, `FAQ`, theme toggle, `Get Started`), `"Jolt Your Productivity."` gradient headline, prominent **`Start for Free`** CTA, 3D sunset workspace hero, and 4 translucent feature cards (`Smart Task Management`, `Beautiful Calendar View`, `Track Progress`, `Seamless Sync`).
- **Authentication:** User registration, login, bcrypt password hashing, JWT authentication, protected frontend routes, logout, and validation errors.
- **Dashboard:** Personalized greeting, total/completed/in-progress/pending/overdue task statistics, circular SVG progress visualization, Quick Add bar, 7-day productivity area chart, upcoming deadlines with 1-click completion, and recent activity feed.
- **My Tasks:** Full task CRUD, detail modal, search by title/description, filters by priority/status/category, sorting by deadline/creation date/priority, and deletion confirmation.
- **Kanban Board:** 4 translucent columns (`Backlog`, `In Progress`, `Review`, `Completed`) with drag-and-drop and dropdown transitions persisted to MongoDB.
- **Calendar:** Monthly calendar displaying actual task deadlines, month navigation, overdue indicators, and clickable Selected-Day task panel with quick scheduling.
- **Analytics:** Total/completed/pending/overdue readouts, completion percentage, 7-day trends, weekly productivity bars, priority distribution, completed vs. pending donut chart, and stacked category breakdown.
- **Profile & Settings:** Account summary, profile update (`name`, `email`, `roleTitle`, `bio`), password change, and logout.

---

## Technologies

### Frontend
- React 18, Vite, React Router v6, Tailwind CSS
- Three.js, React Three Fiber (`@react-three/fiber`)
- Framer Motion, Recharts, Lucide React
- Axios, React Hook Form

### Backend
- Node.js, Express.js, MongoDB, Mongoose
- JSON Web Tokens (`jsonwebtoken`), `bcrypt`
- `express-validator`, `helmet`, `cors`, `dotenv`, custom NoSQL injection sanitizer
- Jest, Supertest, `mongodb-memory-server`

---

## Architecture

```text
React SPA (Vite :5173)
   │  Axios + Bearer JWT (/api/*)
   ▼
Express API (:5000)
   ├── Helmet + CORS + JSON limit + NoSQL Sanitizer
   ├── Auth Middleware (JWT verify + User lookup)
   ├── Validators (express-validator)
   ├── Controllers (Auth, Tasks, Analytics, Profile)
   └── Services (Analytics Aggregations, Activity Audit Log)
   │
   ▼
MongoDB (Mongoose Models: User, Task, Activity)
```

---

## Folder Structure

```text
JOLT/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── assets/            # JOLT logo SVG
│       ├── components/
│       │   ├── layout/        # AppShell, BackgroundCanvas, ProtectedRoute
│       │   ├── tasks/         # TaskFormModal, TaskDetailModal
│       │   └── ui/            # JoltStudioScene3D, FloatingDashboard3D, Badges, Skeletons, ConfirmDialog
│       ├── context/           # AuthContext, ThemeContext, ToastContext
│       ├── hooks/             # useDebounce
│       ├── pages/             # Landing, Register, Login, Dashboard, MyTasks, Kanban, Calendar, Analytics, Profile
│       ├── services/          # api.js, authService, taskService, analyticsService, profileService
│       └── utils/             # constants, date helpers
├── server/
│   ├── config/                # env.js, db.js
│   ├── controllers/           # auth, task, analytics, profile controllers
│   ├── middleware/            # auth, error, sanitize, validate middlewares
│   ├── models/                # User.js, Task.js, Activity.js
│   ├── routes/                # auth, task, analytics, profile routes
│   ├── seed/                  # seedData.js (development seed utility)
│   ├── services/              # activityService.js, analyticsService.js
│   ├── tests/                 # Jest + Supertest integration suites
│   ├── utils/                 # AppError.js, asyncHandler.js, jwt.js
│   ├── validators/            # express-validator rules
│   ├── app.js
│   └── server.js
├── docs/
│   └── screenshots/           # Captured application screenshots
├── docker-compose.yml         # Local MongoDB 7 container
└── README.md
```

---

## Database Setup & Schema

### Setup Options
1. **Docker MongoDB (recommended locally):** `docker compose up -d`
2. **MongoDB Atlas / Local `mongod`:** Set `MONGODB_URI` in `server/.env`.
3. **Zero-setup Dev Evaluation:** Set `USE_IN_MEMORY_DB=true` in `server/.env` (non-production only) to spin up an isolated `mongodb-memory-server` instance.

### Collections
- **`User`**: `name`, `email` (unique), `password` (bcrypt-hashed, `select: false`), `roleTitle`, `bio`, `createdAt`
- **`Task`**: `title`, `description`, `priority` (`Critical|High|Medium|Low`), `status` (`To Do|In Progress|Completed`), `kanbanColumn` (`Backlog|In Progress|Review|Completed`), `category`, `dueDate`, `completedAt`, `userId` (ObjectId ref `User`), `createdAt`, `updatedAt`
- **`Activity`**: `userId` (ObjectId ref `User`), `taskId` (ObjectId ref `Task`), `action`, `description`, `timestamp`

---

## Environment Variables

`server/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/jolt
JWT_SECRET=replace_with_a_long_cryptographically_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
USE_IN_MEMORY_DB=false
```

`client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Execution

### 1. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 2. Optional Seed Data (Development)
```bash
cd server && npm run seed
```
*(Creates sample user `xxxxxx@gmail.com` / `JoltStudio2026!` with 8 sample tasks.)*

### 3. Run Backend
```bash
cd server
npm run dev
```
API listens at `http://localhost:5000`.

### 4. Run Frontend
```bash
cd client
npm run dev
```
App runs at `http://localhost:5173` (proxying `/api` to `http://localhost:5000`).

---

## API Documentation

Protected endpoints require `Authorization: Bearer <token>`.

| Group | Method | Endpoint | Description |
| --- | --- | --- | --- |
| Auth | `POST` | `/api/auth/register` | Register user & return JWT |
| Auth | `POST` | `/api/auth/login` | Login & return JWT |
| Auth | `GET` | `/api/auth/me` | Fetch authenticated user |
| Tasks | `GET` | `/api/tasks` | List, search, filter, and sort user tasks |
| Tasks | `POST` | `/api/tasks` | Create a new task |
| Tasks | `GET` | `/api/tasks/:id` | Get single task (ownership enforced) |
| Tasks | `PUT` | `/api/tasks/:id` | Update task fields |
| Tasks | `DELETE` | `/api/tasks/:id` | Delete task |
| Tasks | `PATCH` | `/api/tasks/:id/status` | Update status and/or Kanban column |
| Analytics | `GET` | `/api/analytics/overview` | Totals, overdue count, completion %, deadlines, activity |
| Analytics | `GET` | `/api/analytics/productivity` | 7-day daily trend & 4-week cadence |
| Analytics | `GET` | `/api/analytics/distribution` | Priority, category, and completed vs. pending data |
| Profile | `GET` | `/api/profile` | Profile & account summary |
| Profile | `PUT` | `/api/profile` | Update name, email, roleTitle, bio |
| Profile | `PUT` | `/api/profile/password` | Verify current password & update password |

---

## Testing

Run the Jest + Supertest backend integration suite:
```bash
cd server
npm test
```

Verified test cases (3 suites, 15 tests):
- Registration, bcrypt hashing, and duplicate email rejection (`409`)
- Login and invalid password rejection (`401`)
- JWT protected endpoint enforcement (`401`) and NoSQL injection blocking (`400`)
- Task creation, editing, deletion, status & Kanban synchronization
- Cross-user task isolation (`403 Forbidden`)
- Invalid input, ObjectId, and date rejection (`400`)
- Search, priority/status/category filtering, and sorting
- Analytics calculation accuracy and profile/password updates

Build & lint the frontend:
```bash
cd client
npm run lint
npm run build
```

Lint the backend:
```bash
cd server
npm run lint
```

---

## Screenshots

### Landing Page
![JOLT Landing Page](docs/screenshots/landing.png)

### Overview Dashboard
![JOLT Overview Dashboard](docs/screenshots/dashboard.png)

### My Tasks
![JOLT My Tasks](docs/screenshots/tasks.png)

### Kanban Board
![JOLT Kanban Board](docs/screenshots/kanban.png)

### Calendar View
![JOLT Calendar View](docs/screenshots/calendar.png)

### Productivity Analytics
![JOLT Productivity Analytics](docs/screenshots/analytics.png)

### Profile & Settings
![JOLT Profile and Settings](docs/screenshots/profile.png)

---

## Demonstration Instructions

1. Start the backend (`cd server && npm run dev`) and frontend (`cd client && npm run dev`).
2. Open `http://localhost:5173` to explore the 3D sunset landing page and toggle `Sunset Dusk` / `Lavender Daylight`.
3. Click `Start for Free` to register a new account (or sign in with seeded `xxxxxx@gmail.com / `JoltStudio2026!`).
4. Create tasks on the Dashboard or `My Tasks`, drag cards across columns on `Kanban Board`, inspect deadlines on `Calendar`, review live metrics on `Analytics`, and update your settings in `Profile`.

---

## Known Limitations

- Touch devices rely on the per-card column selector alongside native HTML5 drag-and-drop on Kanban.
- `USE_IN_MEMORY_DB=true` is ephemeral across server restarts; use local `mongod`, Docker MongoDB, or Atlas for persistent data.

---

## Code0 Usage Experience

> **Verification Policy:** Record only genuine sessions conducted in VS Code with the installed `frigga.code0` extension (`https://marketplace.visualstudio.com/items?itemName=frigga.code0`).

### Activity 1 — Backend Architecture & Middleware Review
- **What I was developing:** `[Record exact Code0 review session on server/app.js & middleware]`
- **How Code0 helped:** `[To be recorded]`
- **What I independently verified:** `[To be recorded]`
- **Final outcome:** `[To be recorded]`

### Activity 2 — Authentication & Security Hardening
- **What I was developing:** `[Record exact Code0 session on authController.js & authMiddleware.js]`
- **How Code0 helped:** `[To be recorded]`
- **What I independently verified:** `[To be recorded]`
- **Final outcome:** `[To be recorded]`

### Activity 3 — Task Ownership & MongoDB Analytics
- **What I was developing:** `[Record exact Code0 session on taskController.js & analyticsService.js]`
- **How Code0 helped:** `[To be recorded]`
- **What I independently verified:** `[To be recorded]`
- **Final outcome:** `[To be recorded]`

### Activity 4 — 3D Lavender Glass Frontend & Integration
- **What I was developing:** `[Record exact Code0 session on React Three Fiber / Axios / Vite setup]`
- **How Code0 helped:** `[To be recorded]`
- **What I independently verified:** `[To be recorded]`
- **Final outcome:** `[To be recorded]`
