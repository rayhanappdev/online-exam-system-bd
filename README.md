# PorikkhaBD — Online Exam System for Bangladesh

A complete online exam platform for Bangladeshi students preparing for **BCS, Bank, SSC, HSC, university admission and government job** exams. Built by **Md Rabbi Rayhan**.

Zero-dependency Node.js backend (only `node:http`, `node:crypto`, `node:fs`) with a vanilla JavaScript single-page frontend. No `npm install` needed — clone and run.

## Features

- **Authentication** — register/login with student, teacher and admin roles; scrypt password hashing (`node:crypto`), bearer-token sessions.
- **Exam catalogue** — search, category/subject filters and pagination; each exam has duration, marks per question, negative marking, pass marks, start/end window, published/draft status and a free/premium flag.
- **Question bank** — MCQ questions with 4 options, correct answer, explanation, difficulty and topic; full CRUD plus bulk JSON import.
- **Live exam room** — questions and options shuffled per attempt, countdown timer enforced by the server, question palette navigator, mark-for-review, autosave with indicator, submit confirmation, one active attempt at a time.
- **Instant grading** — auto-grading with negative marking, pass/fail, and a per-question review with explanations.
- **Merit list & stats** — per-exam leaderboard (best attempt per student), score-distribution chart, my-results history.
- **Teacher/admin console** — separate console view with dashboard stat cards, SVG bar/donut charts, exam CRUD, question bank management with bulk import, and a student attempts list.
- **Modern UI** — dark/light theme, inline SVG icons, toasts, loading/empty states, fully responsive.
- **Rich seed data** — 9 exams across all categories, 72 real MCQ questions (Bangladesh GK, Bangla, English, Math, ICT, Science), seeded students and past attempts so leaderboards and stats are alive from the first run.

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Node.js (>= 18), zero dependencies, layered architecture (config / utils / data / models / middleware / services / controllers / routes) |
| Frontend | Vanilla JavaScript SPA (ES modules), CSS custom properties, inline SVG icons/charts |
| Storage | In-memory store with seed data (swap `backend/src/models/store.js` for a database in production) |
| Tests | Built-in `node:test` runner |

## Screenshots

> Screenshots coming soon: home catalogue, live exam room, result review, merit list and teacher console.

## How to run

```bash
cd backend
npm start          # or: node server.js
```

Then open <http://localhost:5000>. The backend serves both the API (`/api/*`) and the frontend.

Run the tests:

```bash
cd backend
npm test           # node --test tests/
```

Configuration via environment variables (see `.env.example`): `PORT` (default `5000`), `HOST`, `SESSION_TTL_HOURS`.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@porikkhabd.com` | `admin123` |
| Teacher | `teacher@porikkhabd.com` | `teacher123` |
| Student | `student@porikkhabd.com` | `student123` |

## API reference

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | — | Health check |
| GET | `/api/stats/public` | — | Public totals for the hero |
| GET | `/api/dashboard` | Teacher/Admin | Dashboard stats, breakdowns, top scorers |
| GET | `/api/categories` | — | Category and subject lists |
| POST | `/api/auth/register` | — | Register (student/teacher) |
| POST | `/api/auth/login` | — | Login, returns token |
| GET | `/api/auth/me` | User | Current user |
| POST | `/api/auth/logout` | User | Invalidate token |
| GET | `/api/exams?category=&subject=&q=&page=&limit=` | — | List/search exams (drafts hidden from students) |
| POST | `/api/exams` | Teacher/Admin | Create exam |
| GET | `/api/exams/:id` | — | Exam detail |
| PUT | `/api/exams/:id` | Teacher/Admin | Update exam |
| DELETE | `/api/exams/:id` | Teacher/Admin | Delete exam |
| GET | `/api/exams/:id/questions` | Teacher/Admin | Questions of an exam (with answers) |
| POST | `/api/exams/:id/questions` | Teacher/Admin | Add a question |
| POST | `/api/exams/:id/questions/bulk` | Teacher/Admin | Bulk import `{ questions: [...] }` |
| GET | `/api/exams/:id/leaderboard` | — | Merit list |
| GET | `/api/exams/:id/stats` | — | Score distribution and averages |
| GET | `/api/questions?subject=&difficulty=&q=` | Teacher/Admin | Question bank |
| PUT | `/api/questions/:id` | Teacher/Admin | Update question |
| DELETE | `/api/questions/:id?examId=` | Teacher/Admin | Delete question (or detach from one exam) |
| POST | `/api/attempts` | User | Start/resume an attempt `{ examId }` |
| GET | `/api/attempts` | Teacher/Admin | All attempts |
| GET | `/api/attempts/:id` | Owner/Admin | Attempt detail (questions or result) |
| PATCH | `/api/attempts/:id/answers` | Owner | Autosave answers + marked list |
| POST | `/api/attempts/:id/submit` | Owner | Submit and grade |
| GET | `/api/results/me` | User | My submitted results |

## Folder structure

```text
online-exam-system-bd/
├── README.md
├── LICENSE
├── .gitignore
├── .env.example
├── backend/
│   ├── package.json
│   ├── server.js                  # HTTP server + static frontend hosting
│   ├── src/
│   │   ├── config/                # env.js, constants.js
│   │   ├── utils/                 # errors, http, security, validate, grading
│   │   ├── data/                  # questions.js (72 MCQs), seed.js
│   │   ├── models/                # store.js (in-memory), serializers.js
│   │   ├── middleware/            # auth, cors, errorHandler
│   │   ├── services/              # auth, exam, question, attempt, stats
│   │   ├── controllers/           # auth, exam, question, attempt, stats
│   │   └── routes/                # router.js, index.js (API table)
│   └── tests/                     # node:test suites + helpers
└── frontend/
    ├── index.html
    └── src/
        ├── app.js                 # hash router + shell
        ├── components/            # icons, ui cards, SVG charts
        ├── pages/                 # home, auth, examDetail, examRoom,
        │                          # result, leaderboard, myResults, console
        ├── services/              # api client, session/theme state
        ├── utils/                 # dom helpers, formatting
        └── styles/                # base, layout, components, exam, console
```

## Notes

- Data is in-memory and reseeds on every restart — perfect for demos and development. For production, replace the store with a database and add persistent sessions.
- Premium exams are flagged in the UI; payment integration (bKash/Nagad) is the natural next step.
- Admin accounts cannot be self-registered; use the seeded admin or promote a user in the store.

## License

MIT © 2026 Md Rabbi Rayhan
