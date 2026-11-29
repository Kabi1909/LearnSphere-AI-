# LearnSphere AI — AI-Powered Learning Management System

A full-stack MERN application supporting **Admin**, **Instructor**, and **Student** roles with role-based authentication, course & lesson management, automatic quiz grading, Google Gemini AI tutoring & quiz generation, Cloudinary media uploads, Recharts learning analytics, and in-app notifications.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express.js, REST API (`/api/v1`), Zod validation, Helmet, CORS, Express Rate Limit
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** Dual-token JWT (in-memory Access Token + `HttpOnly` Refresh Cookie with SHA-256 hash rotation) & `bcryptjs`
- **AI:** Google Gemini API (`@google/genai`) integrated exclusively through the backend
- **File Storage:** Cloudinary (with automatic local `/uploads` development fallback when Cloudinary keys are left blank)

---

## Project Structure

```text
LearnSphere AI/
├── backend/
│   ├── src/
│   │   ├── config/        # env validation, MongoDB, Cloudinary, Gemini clients
│   │   ├── controllers/   # HTTP request/response handlers
│   │   ├── middleware/    # JWT protect, RBAC authorize, Zod validate, Multer, rate limits, error handler
│   │   ├── models/        # 9 Mongoose schemas (User, Course, Lesson, Enrollment, Quiz, QuizAttempt, AIChatSession, Notification, LearningActivity)
│   │   ├── routes/        # Versioned REST routers (/api/v1/*)
│   │   ├── scripts/       # seed.js demo data generator
│   │   ├── services/      # Business logic, auto-grading engine, analytics aggregations, AI & uploads
│   │   ├── utils/         # AppError, asyncHandler, token & sanitizer utilities
│   │   ├── validators/    # Zod request validation schemas
│   │   ├── app.js
│   │   └── server.js
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/           # Axios client with silent refresh interceptor + resource APIs
    │   ├── components/    # Common UI, Layout, Route Guards, Recharts wrappers, AI Tutor & Quiz Generator
    │   ├── context/       # AuthContext, NotificationContext, ToastContext
    │   ├── hooks/
    │   ├── pages/         # Public, Auth, Admin, Instructor, Student & Shared pages
    │   └── utils/
    └── .env.example
```

---

## Setup & Running Locally

### 1. Prerequisites
- Node.js `>= 18`
- Running MongoDB instance (`mongodb://127.0.0.1:27017/learnsphere_ai` or MongoDB Atlas URI)

### 2. Backend Setup
```bash
cd backend
cp .env.example .env   # Already preconfigured for local dev in backend/.env
npm install
npm run seed           # Seeds demo Admin, Instructors, Students, Courses, Lessons & Quizzes
npm run dev            # Starts API on http://localhost:5000
```

> **Optional Cloud Keys in `backend/.env`:**
> - Set `GEMINI_API_KEY` to enable live Google Gemini responses (otherwise runs in grounded **Demo Fallback** mode).
> - Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for Cloudinary CDN uploads (otherwise saves validated files locally under `backend/uploads/`).

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev            # Starts Vite dev server on http://localhost:5173
```

---

## Seeded Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@learnsphere.edu` | `Admin@123` |
| **Instructor** | `instructor@learnsphere.edu` | `Instructor@123` |
| **Student** | `student@learnsphere.edu` | `Student@123` |

*(Pass `--reset` to `npm run seed -- --reset` to wipe and re-seed demo data cleanly.)*

---

## Key Features & Security Highlights

- **RBAC & Ownership Enforcement:** Every endpoint enforces both role permissions and resource ownership (`course.instructorId` or active `Enrollment`).
- **Assessment Integrity:** Quiz answers (`correctOptionIndex`) and explanations are stripped from student GET payloads; grading executes strictly on the server with attempt-limit enforcement.
- **NoSQL Injection & XSS Hygiene:** Request body/params/query keys starting with `$` or containing `.` are stripped; React Markdown rendering avoids raw HTML injection; refresh tokens use `HttpOnly` cookies with rotation.
- **AI Capabilities:**
  - **AI Learning Assistant:** Context-grounded chat sessions inside each lesson and on `/ai-assistant`.
  - **AI Lesson Summarizer:** Instant Markdown study notes per lesson.
  - **AI Quiz Generator:** Generates structured MCQ & True/False draft quizzes validated with Zod before publishing.
