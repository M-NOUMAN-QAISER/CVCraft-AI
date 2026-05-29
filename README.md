# CVCraft AI — CV Builder with AI Review

A full-stack CV builder web application with AI-powered resume feedback using **Gemini 2.5 Flash**. Users can register, log in (email or Google), and receive detailed AI analysis of their resume across content, structure, and ATS compatibility.

> **SIT725 — Deakin University**
> **Developer:** Muhammad Nouman Qaiser
> **Repository:** [github.com/M-NOUMAN-QAISER/CVCraft-AI](https://github.com/M-NOUMAN-QAISER/CVCraft-AI)

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [AI Review Feature](#ai-review-feature)
- [User Stories](#user-stories)
- [Troubleshooting](#troubleshooting)

---

## Features

- **User Registration** — Create an account with name, email and password (bcrypt hashed)
- **User Login** — Sign in with email/password and receive a JWT token (1-day expiry)
- **Google OAuth** — Sign in with Google — account created automatically on first login
- **User Logout** — Invalidates the JWT by blacklisting it in MongoDB
- **AI CV Review** — Upload a resume PDF and get instant AI feedback powered by Gemini 2.5 Flash
  - Content Score (0–100)
  - Structure Score (0–100)
  - ATS Compatibility Score (0–100)
  - Overall Score (weighted)
  - Strengths and weaknesses
  - 5 prioritised actionable suggestions
  - Keyword analysis (found vs missing)
  - Section presence checklist
- **Security** — JWT authentication, rate limiting, CORS origin restriction, no internal errors exposed to client

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, Vanilla JavaScript |
| Backend | Node.js, Express.js (ESM) |
| Database | MongoDB + Mongoose |
| AI | Google Gemini 2.5 Flash |
| Auth | JWT + bcrypt + Google OAuth 2.0 (Passport.js) |
| Validation | Joi |
| File Upload | Multer (memory storage) |
| Security | express-rate-limit, CORS |

---

## Project Structure

```
CVCraft-AI/
├── backend/
│   ├── app.js                              ← Express entry point, CORS, rate limiting, Passport
│   ├── .env                                ← Environment variables (not committed)
│   ├── .env.example                        ← Environment variable template
│   ├── package.json
│   ├── controller/
│   │   ├── user.controller.js              ← Register, login, logout
│   │   ├── googleAuth.controller.js        ← Google OAuth callback handler
│   │   └── aiFeedback.controller.js        ← AI resume analysis (Gemini 2.5 Flash)
│   ├── middleware/
│   │   ├── authenticate.js                 ← JWT verification middleware
│   │   ├── joiValidation.js                ← Request body validation
│   │   └── schema/
│   │       ├── userLogin.js
│   │       └── userRegistration.js
│   ├── model/
│   │   ├── registerTables.js               ← Register all Mongoose models
│   │   ├── user/user.table.js              ← User model (supports local + Google auth)
│   │   ├── aiFeedback/aiFeedback.table.js
│   │   ├── authToken/authToken.table.js    ← JWT blacklist
│   │   └── ...other models
│   └── routes/
│       ├── routes.js                       ← Route registration
│       ├── user/userRoute.js               ← Auth routes (register, login, logout)
│       ├── auth/googleAuthRoute.js         ← Google OAuth routes
│       └── ai/aiFeedbackRoute.js           ← AI feedback route (protected)
└── frontend/
    └── index.html                          ← Single-page application (5 pages)
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB running locally or MongoDB Atlas
- Google Gemini API key — [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
- Google OAuth credentials — [console.cloud.google.com](https://console.cloud.google.com)

### 1. Clone the repository

```bash
git clone https://github.com/M-NOUMAN-QAISER/CVCraft-AI.git
cd CVCraft-AI
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in all values — see [Environment Variables](#environment-variables).

### 4. Start the backend

```bash
npm start
```

You should see:
```
MongoDB connected
All tables registered
server running on port 3000
```

### 5. Serve the frontend

Open a new terminal:

```bash
cd frontend
npx serve . -l 4000
```

### 6. Open in browser

Navigate to **`http://localhost:4000`**

---

## Environment Variables

Create a `.env` file in the `backend/` folder (copy from `.env.example`):

```env
# Database
MONGO_URI=mongodb://localhost:27017/cv_builder

# Authentication
JWT_SECRET=your_jwt_secret_here

# Google OAuth
# Get from: console.cloud.google.com → APIs & Services → Credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# AI — Gemini 2.5 Flash
# Get a free key at: https://aistudio.google.com/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# Server
PORT=3000

# CORS — comma-separated list of allowed frontend origins
ALLOWED_ORIGINS=http://localhost:4000
```

> ⚠️ Never commit `.env` to Git. Make sure `.gitignore` includes `.env`.

---

## API Reference

Base URL: `http://localhost:3000`

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/UserRegister` | Register a new user | No |
| POST | `/UserLogin` | Login and receive JWT token | No |
| POST | `/UserLogout` | Logout and invalidate token | Yes |
| GET | `/auth/google` | Redirect to Google sign-in | No |
| GET | `/auth/google/callback` | Google OAuth callback | No |

#### Register
```bash
curl -X POST http://localhost:3000/UserRegister \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","password":"password123"}'
```

#### Login
```bash
curl -X POST http://localhost:3000/UserLogin \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

#### Google Sign-In
Open in browser: `http://localhost:3000/auth/google`

### AI Feedback

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/ai/feedback` | Analyze a resume PDF with Gemini 2.5 Flash | Yes |

#### Analyze Resume
```bash
curl -X POST http://localhost:3000/ai/feedback \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "resume=@/path/to/resume.pdf"
```

#### Response
```json
{
  "success": true,
  "meta": { "filename": "resume.pdf" },
  "feedback": {
    "scores": {
      "content": 70,
      "structure": 60,
      "ats": 65,
      "overall": 66
    },
    "summary": "Strong leadership and technical skills...",
    "strengths": ["..."],
    "weaknesses": ["..."],
    "suggestions": [
      {
        "category": "Structure",
        "priority": "High",
        "suggestion": "Condense resume to 2 pages",
        "impact": "Easier to read and parse by ATS"
      }
    ],
    "keywords": {
      "found": ["Python", "Machine Learning"],
      "missing": ["Supply Chain", "Agile"]
    },
    "sectionAnalysis": {
      "hasContactInfo": true,
      "hasSummary": true,
      "hasExperience": true,
      "hasEducation": true,
      "hasSkills": true,
      "hasAchievements": true
    }
  }
}
```

---

## AI Review Feature

The AI Review page allows users to:

1. Drag & drop or browse to select a resume PDF
2. The PDF is converted to base64 and sent directly to **Gemini 2.5 Flash**
3. Gemini reads and analyzes the resume natively
4. Results are rendered as a full visual report:
   - Color-coded score cards (green ≥ 75, amber ≥ 50, red < 50)
   - Animated score breakdown bars
   - Suggestion cards with category and priority badges (High / Medium / Low)
   - Keyword chips — found (green) vs missing (red)
   - Section presence checklist

> The AI Review page requires the user to be logged in. Unauthenticated requests return `401`.

### Scoring Rubric

| Score | Weight | Measures |
|-------|--------|---------|
| Content | 40% | Writing quality, action verbs, quantified achievements |
| Structure | 30% | Logical flow, section ordering, readability |
| ATS | 30% | Keyword density, standard headings, parseable format |
| Overall | — | Weighted average of the three above |

---

## Google OAuth Flow

```
User clicks "Sign in with Google"
        ↓
GET /auth/google  →  redirects to Google consent screen
        ↓
User approves  →  Google redirects to GET /auth/google/callback
        ↓
Backend finds or creates user in MongoDB
        ↓
JWT issued  →  frontend redirected with token in URL params
        ↓
Frontend saves token to localStorage  →  user lands on dashboard
```

- If the email already exists as a local account, the Google ID is linked to it
- Google users do not need a password
- Same JWT format as local login — all protected routes work identically

---

## Security

| Measure | Implementation |
|---------|---------------|
| Password hashing | bcrypt (salt rounds: 10) |
| JWT authentication | 1-day expiry, blacklisted on logout |
| Google OAuth | passport-google-oauth20, no password stored |
| Rate limiting | 100 req/15min globally, 10 req/15min on `/ai/` |
| CORS | Restricted to `ALLOWED_ORIGINS` in `.env` |
| Error handling | Internal errors logged server-side only, safe messages returned to client |

---

## User Stories

| ID | Story | Status |
|----|-------|--------|
| US1 | As a user, I can register a new account | ✅ Done |
| US2 | As a user, I can log in with email and password | ✅ Done |
| US3 | As a user, I can log out | ✅ Done |
| US4 | As a user, I can sign in with Google | ✅ Done |
| US5 | As a user, I can upload my resume and get AI feedback | ✅ Done |
| US6 | As a user, I can see content, structure, ATS and overall scores | ✅ Done |
| US7 | As a user, I can see actionable suggestions to improve my resume | ✅ Done |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `MongoDB connected` not showing | Make sure MongoDB is running: `mongod` |
| `GEMINI_API_KEY` not found | Check `.env` — key must not be commented out with `#` |
| `passport` not found | Run `npm install passport passport-google-oauth20` |
| `express-rate-limit` not found | Run `npm install express-rate-limit` |
| CORS error in browser | Check `ALLOWED_ORIGINS` in `.env` matches your frontend URL |
| Google sign-in redirect fails | Check `GOOGLE_CALLBACK_URL` matches the redirect URI in Google Cloud Console |
| Frontend can't reach backend | Backend on port 3000, frontend on port 4000 |
| AI analysis returns 401 | You must be logged in — click Sign in first |
| AI analysis timeout | Gemini 2.5 Flash may take 15–30s — wait it out |
| PDF not analysed | Re-export via Chrome → Print → Save as PDF |

---

## Links

- GitHub: [github.com/M-NOUMAN-QAISER/CVCraft-AI](https://github.com/M-NOUMAN-QAISER/CVCraft-AI)
- Gemini API: [aistudio.google.com](https://aistudio.google.com)
- Google Cloud Console: [console.cloud.google.com](https://console.cloud.google.com)
- Node.js: [nodejs.org](https://nodejs.org)
- MongoDB: [mongodb.com](https://mongodb.com)