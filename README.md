<div align="center">

<img src="client/public/logo.png" alt="WisdomQuantums Logo" width="90" />

# Student Exam Portal

### A Full-Stack Online Examination Platform by WisdomQuantums Solution Pvt. Ltd.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=node.js)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb)](https://mongodb.com)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.8-010101?style=flat-square&logo=socket.io)](https://socket.io)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite)](https://vitejs.dev)
[![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)](LICENSE)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Live Features](#live-features)
  - [Student Features](#student-features)
  - [Admin Features](#admin-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Variables](#environment-variables)
  - [Installation](#installation)
  - [Running the App](#running-the-app)
- [API Reference](#api-reference)
- [Database Models](#database-models)
- [Security Architecture](#security-architecture)
- [Real-Time & WebRTC](#real-time--webrtc)
- [Exam Flow](#exam-flow)
- [Anti-Cheat System](#anti-cheat-system)
- [Certificate Generation](#certificate-generation)
- [Default Admin Credentials](#default-admin-credentials)
- [Scripts](#scripts)
- [Contributing](#contributing)

---

## Overview

**Student Exam Portal** is a secure, feature-rich Computer-Based Testing (CBT) platform built for academic institutions. It provides a seamless experience for students to take MCQ-based examinations online, while giving administrators complete control over question banks, student management, real-time proctoring, and performance analytics.

The platform is built on a modern **React + Node.js + MongoDB** stack with real-time capabilities powered by **Socket.io** and **WebRTC** for live camera-based proctoring.

> Developed and maintained by **WisdomQuantums Solution Pvt. Ltd.**

### Key Highlights

- 🎓 Full student lifecycle — from registration to certificate issuance
- 🔒 JWT-based authentication with DOB as password
- 📹 Live WebRTC camera feed streamed to admin during exams
- 🛡️ Comprehensive anti-cheat system (fullscreen enforcement, tab detection, network loss detection)
- 📊 Real-time analytics and score distribution charts
- 📜 Downloadable certificates in PDF, PNG, and JPEG formats
- 🔔 In-app notification system for students and admins
- ⚡ Rate limiting on all sensitive endpoints to prevent abuse

---

## Live Features

### Student Features

| Feature | Description |
|---|---|
| **Login** | Authenticate using username + date of birth. Auto-redirects based on role. |
| **Dashboard** | Personalized welcome banner, stats cards (exams taken, average score, best score, pass rate), quick actions, and recent results. |
| **Exam Instructions** | Official CBT instruction page with candidate profile, exam summary, critical alert rules, and a declaration checkbox. Proceeds to browser check. |
| **Browser Check** | System compatibility check (browser, camera, microphone) before the exam begins. |
| **Quiz (Exam)** | Full-screen MCQ examination with 1-minute-per-question timer, question navigator panel, mark-for-review, live camera feed, and auto-submission. |
| **Result** | Instant result display with circular progress, grade label, correct/wrong counts, and performance bar. |
| **Exam History** | Full paginated history of all past exam attempts with scores and dates. |
| **Score Analyzer** | Deep analytics on personal performance — score trends, grade breakdown, pass/fail ratio. |
| **Certificate** | Downloadable achievement certificate (PDF / PNG / JPEG) for passed exams, with grade seal, Director's signature, and unique certificate ID. |
| **Profile** | View and update personal information including profile photo (base64). |
| **About** | Platform information page. |
| **Forgot Credentials** | Submit a recovery request with name, email, and mobile. Admin reviews and resolves. |

### Admin Features

| Feature | Description |
|---|---|
| **Dashboard** | Overview stats (total students, questions, exams taken), recent results and recent students, quick action buttons. |
| **Manage Students** | Full CRUD — add, edit, delete students. Each student has username, DOB, name, email, mobile, address, college, course, branch, and profile photo. |
| **Manage Questions** | Full CRUD for the question bank — add MCQ questions with up to 5 options and a correct answer marker. |
| **Results Management** | View all exam results with student name, score, date, and pass/fail status. |
| **Analytics** | Visual metrics — score distribution, grade-wise breakdown, top performers leaderboard, pass/fail rates, and key stats. |
| **Camera Monitor** | Live WebRTC-based camera surveillance panel. View real-time video tiles of all students currently in exam. Risk levels, violation counts, camera-off alerts. |
| **Activity Management** | Full proctoring log — every violation event (fullscreen exit, tab switch, copy attempt, keyboard shortcut block, etc.) is logged per student per session. |
| **Role & Permissions** | View and verify role-based access control configuration. |
| **Forgot Password Requests** | Review and resolve student credential recovery requests with status (pending / resolved / rejected) and admin notes. |
| **Admin Profile** | Update admin name, email, mobile, address, and profile photo. |
| **Change Password** | Change admin login password (DOB) by verifying current DOB first. |
| **Admin Settings** | Portal-level settings management. |
| **Notifications** | Receive real-time in-app notifications for new student registrations and other events. |


---

## Tech Stack

### Frontend (`/client`)

| Technology | Version | Purpose |
|---|---|---|
| React | 19.x | UI framework |
| React Router DOM | 7.x | Client-side routing |
| Tailwind CSS | 3.4.x | Utility-first styling |
| Vite | 8.x | Build tool & dev server |
| Axios | 1.18.x | HTTP client with interceptors |
| Socket.io Client | 4.8.x | Real-time WebSocket communication |
| html2canvas | 1.4.x | Certificate DOM-to-canvas capture |
| jsPDF | 4.2.x | PDF generation from canvas |
| PostCSS + Autoprefixer | latest | CSS processing |

### Backend (`/server`)

| Technology | Version | Purpose |
|---|---|---|
| Node.js | 18+ | JavaScript runtime |
| Express | 5.x | Web framework |
| MongoDB | latest | NoSQL database |
| Mongoose | 9.x | ODM for MongoDB |
| Socket.io | 4.8.x | WebSocket server (real-time + WebRTC signaling) |
| JSON Web Token | 9.x | Stateless authentication |
| bcryptjs | 3.x | Password (DOB) hashing |
| Nodemailer | 6.9.x | Email delivery (forgot password) |
| Helmet | 8.x | HTTP security headers |
| CORS | 2.8.x | Cross-origin resource sharing |
| express-rate-limit | 8.5.x | API rate limiting |
| validator | 13.x | Input validation |
| dotenv | 17.x | Environment variable management |
| nodemon | 3.x | Dev auto-restart |

---

## Project Structure

```
Student-Exam-Portal/
├── client/                          # React frontend (Vite)
│   ├── public/
│   │   ├── logo.png                 # App logo
│   │   ├── favicon.ico
│   │   └── og-image.png
│   ├── src/
│   │   ├── assets/                  # Static images
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   │   ├── AdminSidebar.jsx
│   │   │   │   └── QuestionTable.jsx
│   │   │   ├── common/
│   │   │   │   ├── AdminLayout.jsx  # Admin page wrapper with sidebar
│   │   │   │   ├── StudentLayout.jsx# Student page wrapper with sidebar
│   │   │   │   ├── Header.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   └── student/
│   │   │       ├── QuizCard.jsx
│   │   │       └── StudentSidebar.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Global auth state + axios interceptors
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   └── Login.jsx        # Login + Forgot Password modal
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── ManageStudents.jsx
│   │   │   │   ├── ManageQuestions.jsx
│   │   │   │   ├── ResultsManagement.jsx
│   │   │   │   ├── Analytics.jsx
│   │   │   │   ├── CameraMonitor.jsx
│   │   │   │   ├── ActivityManagement.jsx
│   │   │   │   ├── RolePermissions.jsx
│   │   │   │   ├── ForgotPasswordRequests.jsx
│   │   │   │   ├── AdminProfile.jsx
│   │   │   │   ├── AdminSettings.jsx
│   │   │   │   └── ChangePassword.jsx
│   │   │   └── student/
│   │   │       ├── StudentDashboard.jsx
│   │   │       ├── Instructions.jsx
│   │   │       ├── BroswerCheck.jsx
│   │   │       ├── Quiz.jsx
│   │   │       ├── Result.jsx
│   │   │       ├── ExamHistory.jsx
│   │   │       ├── ScoreAnalyzer.jsx
│   │   │       ├── Certificate.jsx
│   │   │       ├── Profile.jsx
│   │   │       └── About.jsx
│   │   ├── services/
│   │   │   ├── authService.js       # Login, forgot password API calls
│   │   │   ├── adminService.js      # Admin CRUD API calls
│   │   │   ├── studentService.js    # Student quiz, profile, history
│   │   │   ├── notificationService.js
│   │   │   └── roleService.js
│   │   ├── App.jsx                  # Route definitions
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env                         # VITE_API_URL
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── server/                          # Express backend
│   ├── config/
│   │   ├── db.js                    # MongoDB connection
│   │   └── permissions.js           # Role-permission map
│   ├── controllers/
│   │   ├── authController.js        # Login, forgot password logic
│   │   ├── adminController.js       # Admin CRUD operations
│   │   ├── studentController.js     # Student profile, quiz, results
│   │   ├── activityController.js    # Proctoring violation logs
│   │   ├── notificationController.js
│   │   └── roleController.js
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT verification
│   │   ├── roleMiddleware.js        # Role-based access control
│   │   └── validateMiddleware.js    # express-validator rules
│   ├── models/
│   │   ├── User.js                  # Student & Admin schema
│   │   ├── Quiz.js                  # Question schema
│   │   ├── Result.js                # Exam result schema
│   │   ├── ActivityLog.js           # Proctoring log schema
│   │   ├── Notification.js          # Notification schema
│   │   └── ForgotPasswordRequest.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── studentRoutes.js
│   │   └── notificationRoutes.js
│   ├── seeds/
│   │   └── seedQuestions.js         # Seed MCQ questions into DB
│   ├── .env                         # Server environment variables
│   ├── server.js                    # Main server entry point
│   └── package.json
│
├── .gitignore
└── README.md
```


---

## Getting Started

### Prerequisites

Ensure the following are installed on your machine:

- **Node.js** v18 or higher — [nodejs.org](https://nodejs.org)
- **npm** v9 or higher (bundled with Node.js)
- **MongoDB** v6+ running locally, or a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster URI
- **Git** — [git-scm.com](https://git-scm.com)
- A Gmail account (or SMTP provider) for the forgot-password email feature

---

### Environment Variables

#### Server (`server/.env`)

Create `server/.env` with the following keys:

```env
# MongoDB connection string
MONGO_URI=mongodb://localhost:27017/student_exam_portal

# JWT secret (use a long, random string in production)
JWT_SECRET=your_super_secret_jwt_key_here

# Token expiry
JWT_EXPIRES_IN=7d

# Server port
PORT=5000

# CORS — frontend origin
CORS_ORIGIN=http://localhost:5173

# Default admin credentials (seeded on first startup)
ADMIN_USERNAME=admin
ADMIN_DOB=2000-01-01

# Nodemailer — Gmail SMTP for forgot-password emails
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
```

> **Note:** For Gmail, generate an **App Password** at Google Account → Security → 2-Step Verification → App Passwords. Do NOT use your regular password.

#### Client (`client/.env`)

Create `client/.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

---

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/your-username/Student-Exam-Portal.git
cd Student-Exam-Portal
```

**2. Install server dependencies**

```bash
cd server
npm install
```

**3. Install client dependencies**

```bash
cd ../client
npm install
```

---

### Running the App

**Start the backend server** (from the `server` folder):

```bash
# Development mode (with auto-restart via nodemon)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`.  
On first startup, a default admin account is automatically seeded using the credentials from your `.env`.

**Start the frontend** (from the `client` folder):

```bash
npm run dev
```

The React app will be available at `http://localhost:5173`.

**Seed questions (optional)**

To populate the question bank with sample MCQ questions:

```bash
cd server
node seeds/seedQuestions.js
```

---

## API Reference

All API routes are prefixed with `/api`. Protected routes require a valid JWT token in the `Authorization: Bearer <token>` header.

### Auth Routes — `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/login` | Public | Authenticate with username + DOB. Returns JWT token and user object. Rate limited: 10 attempts / 15 min. |
| `POST` | `/forgot-password` | Public | Submit a password recovery request with name, email, and mobile. Rate limited: 5 requests / 30 min. |

### Admin Routes — `/api/admin`

> All routes require `Authorization: Bearer <token>` and `role: admin`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/dashboard-stats` | Get total students, questions, and results count |
| `GET` | `/profile` | Get admin profile |
| `PUT` | `/profile` | Update admin profile (name, email, mobile, address, photo) |
| `PUT` | `/change-password` | Change admin password (DOB verification required) |
| `GET` | `/students` | List all students |
| `POST` | `/students` | Add a new student |
| `PUT` | `/students/:id` | Update a student |
| `DELETE` | `/students/:id` | Delete a student |
| `GET` | `/questions` | List all MCQ questions |
| `POST` | `/questions` | Add a new question |
| `PUT` | `/questions/:id` | Update a question |
| `DELETE` | `/questions/:id` | Delete a question |
| `GET` | `/results` | Get all exam results (with student details populated) |
| `GET` | `/roles` | Get roles and permission map |
| `POST` | `/roles/check` | Check a specific permission |
| `GET` | `/roles/my-permissions` | Get current admin permissions |
| `GET` | `/activity-logs` | Get all proctoring/activity logs |
| `GET` | `/activity-logs/stats/summary` | Get activity summary statistics |
| `GET` | `/activity-logs/:userId` | Get activity logs for a specific student |
| `DELETE` | `/activity-logs/:id` | Delete an activity log entry |
| `GET` | `/forgot-requests` | List all forgot-password requests |
| `PUT` | `/forgot-requests/:id` | Update request status (pending / resolved / rejected) |
| `DELETE` | `/forgot-requests/:id` | Delete a forgot-password request |

### Student Routes — `/api/student`

> All routes require `Authorization: Bearer <token>` and `role: student`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/profile` | Get student profile |
| `PUT` | `/profile` | Update student profile (name, mobile, address, photo) |
| `GET` | `/quiz` | Get randomized exam questions |
| `POST` | `/submit` | Submit exam answers. Returns score and result. Rate limited: 5 submissions / 10 min. |
| `GET` | `/history` | Get all past exam results for the current student |
| `POST` | `/log-violation` | Log a proctoring violation event. Rate limited: 30 logs / min. |
| `GET` | `/my-permissions` | Get current student permissions |

### Notification Routes — `/api/notifications`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Get notifications for the current user |
| `PUT` | `/:id/read` | Mark a notification as read |
| `PUT` | `/read-all` | Mark all notifications as read |
| `DELETE` | `/:id` | Delete a notification |


---

## Database Models

### User

Stores both students and admins. Role distinguishes them.

| Field | Type | Description |
|---|---|---|
| `username` | String (unique) | Login identifier |
| `dob` | Date | Used as password for login |
| `role` | String (`student` / `admin`) | Access level |
| `name` | String | Full name |
| `email` | String | Email address |
| `mobile` | String | 10-digit mobile number |
| `address` | String | Home address |
| `college` | String | Institution name |
| `course` | String | Enrolled course |
| `branch` | String | Enrolled branch/stream |
| `profilePhoto` | String | Base64 encoded image |
| `createdAt` | Date | Auto-managed by Mongoose |

### Quiz (Question Bank)

| Field | Type | Description |
|---|---|---|
| `question` | String | The question text |
| `options` | Array of Strings | Answer choices (2–5 options) |
| `correctAnswer` | String | The correct option value |

### Result

| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId (ref: User) | Student who took the exam |
| `score` | Number | Number of correct answers |
| `total` | Number | Total questions in that attempt |
| `examDate` | Date | When the exam was taken |
| `answers` | Array | Student's submitted answers |

### ActivityLog (Proctoring)

| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId (ref: User) | Student being monitored |
| `sessionId` | String | Unique exam session ID |
| `type` | String | Violation type (e.g., `tab_switch`, `fullscreen_exit`, `copy_attempt`) |
| `detail` | String | Additional context about the violation |
| `timestamp` | Date | When the event occurred |

### ForgotPasswordRequest

| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId (ref: User) | Matched student (if found) |
| `name` | String | Name submitted by the user |
| `email` | String | Email submitted |
| `mobile` | String | Mobile number submitted |
| `status` | String (`pending` / `resolved` / `rejected`) | Admin resolution status |
| `adminNote` | String | Admin's note on the request |
| `resolvedAt` | Date | When the admin resolved it |

### Notification

| Field | Type | Description |
|---|---|---|
| `userId` | ObjectId (ref: User) | Recipient |
| `role` | String | Recipient's role |
| `type` | String | Notification type (e.g., `new_student`, `welcome`) |
| `title` | String | Notification headline |
| `message` | String | Notification body |
| `link` | String | Optional deep link |
| `read` | Boolean | Read/unread status |
| `refId` | ObjectId | Reference to a related document |

---

## Security Architecture

The platform implements multiple layers of security:

### Authentication & Authorization
- **JWT Tokens** — issued on login, expire per `JWT_EXPIRES_IN` setting
- **DOB as Password** — date of birth is stored as a hashed value (bcryptjs); used as the login credential
- **Role-Based Access Control** — `authMiddleware` verifies JWT; `roleMiddleware` checks role against required access level
- **Auto-logout** — Axios response interceptor on the frontend auto-logs out the user on `401` responses with expired/invalid token messages

### Input Validation & Sanitization
- **express-validator** rules applied on all write endpoints (student create/update, question create/update, password change)
- **MongoDB operator injection prevention** — a custom inline sanitizer strips `$` prefixed keys and keys with `.` from `req.body` and `req.params` (compatible with Express 5)
- **Payload size limit** — request bodies are capped at `1mb`; profile photo uploads are validated to be under ~2MB

### HTTP Security
- **Helmet.js** sets secure HTTP headers (CSP, HSTS, X-Frame-Options, etc.)
- **CORS** is configured to only allow the frontend origin (`CORS_ORIGIN` env variable)
- **Rate Limiting** on all sensitive endpoints:
  - Login: 10 attempts / 15 min (failed attempts only)
  - Forgot password: 5 requests / 30 min
  - Admin write operations: 60 requests / 5 min
  - Quiz submission: 5 submissions / 10 min
  - Violation logging: 30 logs / 1 min

---

## Real-Time & WebRTC

### Socket.io Event Architecture

The server maintains two rooms:

- **`exam-room`** — students join when they start the exam
- **`admin-room`** — admins join when they open Camera Monitor

| Event | Direction | Description |
|---|---|---|
| `student:join` | Client → Server | Student registers in exam room with their info |
| `admin:join` | Client → Server | Admin registers in admin room |
| `admin:current-students` | Server → Admin | List of currently active students sent on admin connect |
| `admin:student-joined` | Server → Admin | Broadcast when a new student joins |
| `admin:student-left` | Server → Admin | Broadcast when a student disconnects |
| `admin:camera-status-update` | Server → Admin | Camera on/off status update per student |
| `admin:join-notify` | Server → Student | Notifies existing students when a new admin connects so they re-send WebRTC offers |
| `webrtc:offer` | Student → Admin | SDP offer for WebRTC peer connection |
| `webrtc:offer-broadcast` | Student → All Admins | Broadcast offer to all admins in the room |
| `webrtc:answer` | Admin → Student | SDP answer completing the WebRTC handshake |
| `webrtc:ice-candidate` | Bidirectional | ICE candidates for NAT traversal |

### WebRTC Flow

```
Student (Exam Page)                     Admin (Camera Monitor)
       |                                          |
       |-- student:join -----------------------> |
       |                                          |
       |    (admin joins later)                   |
       |<-- admin:join-notify ------------------- |
       |                                          |
       |-- webrtc:offer (SDP) -------------> signaling server --> admin
       |                                          |
       |<-- webrtc:answer (SDP) <------------ signaling server <-- admin
       |                                          |
       |<-> webrtc:ice-candidate (bidirectional) -|
       |                                          |
       |===== P2P Video Stream ==================>|
```

ICE servers used: `stun:stun.l.google.com:19302` and `stun:stun1.l.google.com:19302`


---

## Exam Flow

The full student journey through an exam follows these steps:

```
Login
  └─► Student Dashboard
        └─► Exam Instructions
              │   (Read all rules, check declaration checkbox)
              └─► Browser Check
                    │   (Verify browser, camera, microphone)
                    └─► Quiz (Fullscreen MCQ Exam)
                          │   - Timer: 1 min per question
                          │   - Live camera stream to admins
                          │   - Anti-cheat enforcement active
                          └─► [Submit / Auto-submit]
                                └─► Result Page
                                      ├─► Exam History
                                      ├─► Score Analyzer
                                      └─► Certificate (if passed ≥ 50%)
```

### Exam Timer

- Total time = number of questions × 60 seconds
- Timer is displayed prominently in the exam header
- Last 60 seconds triggers a pulsing red urgent state
- Time progress bar shown below the header

### Question Navigator

- Grid of numbered buttons on the right panel
- Green: answered | Red: unanswered | Orange: marked for review
- Click any number to jump to that question

---

## Anti-Cheat System

The exam enforces the following security measures on the client:

| Violation | Detection Method | Consequence |
|---|---|---|
| **Exit Fullscreen** | `fullscreenchange` DOM event | 5-second countdown overlay; auto-submit if not resolved |
| **Tab Switch / Window Blur** | `visibilitychange` event | 5-second countdown overlay; auto-submit if not resolved |
| **Network Loss** | `offline` window event | 5-second countdown overlay; auto-submit if not resolved |
| **Page Refresh / Navigation** | `beforeunload` event | Warning dialog |
| **Copy attempt** | `copy` DOM event | Blocked + violation logged |
| **Paste attempt** | `paste` DOM event | Blocked silently |
| **Right-click** | `contextmenu` event | Blocked + violation logged |
| **DevTools shortcuts** | `keydown` event | F12, Ctrl+U/I/J/S, Ctrl+Shift+I/C/J blocked + logged |
| **Alt+Tab** | `keydown` event | Blocked + logged |

All violations are sent to the backend via `POST /api/student/log-violation` and stored in the `ActivityLog` collection. Admins can view these in the **Activity Management** page.

Each violation is stamped with:
- Student user ID
- Unique exam session ID (`sess_<timestamp>_<random>`)
- Violation type
- Descriptive detail string
- Server timestamp

---

## Certificate Generation

Certificates are generated entirely on the client using **html2canvas** and **jsPDF**:

1. The `CertTemplate` component renders a 1122×794px professional certificate layout as a React DOM element (hidden from normal view)
2. `html2canvas` captures it at 2× scale for high-DPI quality
3. For **PDF**: the canvas is embedded into a landscape A4 jsPDF document
4. For **Image**: the canvas is converted to a data URL in the selected format (PNG / JPG / JPEG) and triggered as a download

Certificate contents:
- WisdomQuantums logo and organization name
- Candidate full name, username, college, and course
- Score, percentage, grade (A+ / A / B / C / F), and result label
- Exam date and issue date
- Unique certificate ID (`WQ-<year>-<id suffix>`)
- Grade seal with decorative dashed border
- Director's signature (Mr. Sumit Singh)
- Company stamp placeholder
- Corner accents and gradient top/bottom bars

Certificates are only available for exams where the student scored ≥ 50%.

---

## Default Admin Credentials

On first server startup, a default admin account is seeded if none exists. The credentials come from `server/.env`:

```
Username : (value of ADMIN_USERNAME in .env)
Password : (value of ADMIN_DOB in .env, formatted as YYYY-MM-DD)
```

Default example values (change these before deploying):
```
Username : admin
Password : 2000-01-01  (select this date in the DOB picker on login)
```

> ⚠️ **Security Notice:** Change the default admin credentials immediately after first login in any non-development environment.

---

## Scripts

### Server

```bash
# From /server directory
npm run dev       # Start with nodemon (hot reload)
npm start         # Start without nodemon (production)

# Seed sample questions into MongoDB
node seeds/seedQuestions.js
```

### Client

```bash
# From /client directory
npm run dev       # Start Vite dev server (http://localhost:5173)
npm run build     # Production build → /client/dist
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

---

## Contributing

Contributions, bug reports, and feature requests are welcome.

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

Please follow the existing code style. This project uses:
- Functional React components with hooks
- Tailwind CSS utility classes (no custom CSS unless necessary)
- CommonJS (`require`) on the server
- ESM (`import`) on the client

---

<div align="center">

**Made with ❤️ by WisdomQuantums Solution Pvt. Ltd.**

© 2026 WisdomQuantums Solution Pvt. Ltd. · All Rights Reserved

</div>
