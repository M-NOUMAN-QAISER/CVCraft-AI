# CVCraft AI — CV Builder with AI Review

A full-stack CV builder web application with AI-powered resume feedback using **Gemini 2.5 Flash**. Users can register, log in, and receive detailed AI analysis of their resume across content, structure, and ATS compatibility.

> **SIT725 — Deakin University**
> **Developer:** Muhammad Nouman Qaiser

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
- **User Login** — Sign in and receive a JWT token (1-day expiry)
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

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, Vanilla JavaScript |
| Backend | Node.js, Express.js (ESM) |
| Database | MongoDB + Mongoose |
| AI | Google Gemini 2.5 Flash |
| Auth | JWT + bcrypt |
| Validation | Joi |
| File Upload | Multer (memory storage) |

---

## Project Structure

```
CVCraft-AI/
├── backend/
│   ├── app.js                              ← Express entry point + CORS
│   ├── .env                                ← Environment variables (not committed)
│   ├── .env.example                        ← Environment variable template
│   ├── package.json
│   ├── controller/
│   │   ├── user.controller.js              ← Register, login, logout
│   │   └── aiFeedback.controller.js        ← AI resume analysis (Gemini 2.5 Flash)
│   ├── middleware/
│   │   ├── authenticate.js                 ← JWT verification
│   │   ├── joiValidation.js                ← Request validation
│   │   └── schema/
│   │       ├── userLogin.js
│   │       └── userRegistration.js
│   ├── model/
│   │   ├── registerTables.js
│   │   ├── user/user.table.js
│   │   ├── aiFeedback/aiFeedback.table.js
│   │   ├── authToken/authToken.table.js
│   │   └── ...other models
│   └── routes/
│       ├── routes.js                       ← Route registration
│       ├── user/userRoute.js               ← Auth routes
│       └── ai/aiFeedbackRoute.js           ← AI feedback route
└── frontend/
    └── index.html                          ← Single-page application
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB running locally or MongoDB Atlas
- Google Gemini API key — [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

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

Open `.env` and fill in your values — see [Environment Variables](#environment-variables).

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

# AI — Gemini 2.5 Flash
# Get a free key at: https://aistudio.google.com/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# Server
PORT=3000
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

### AI Feedback

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/ai/feedback` | Analyze a resume PDF with Gemini 2.5 Flash | No |

#### Analyze Resume
```bash
curl -X POST http://localhost:3000/ai/feedback \
  -F "resume=@/path/to/resume.pdf"
```

#### Response
```json
{
  "success": true,
  "meta": {
    "filename": "resume.pdf"
  },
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

### Scoring Rubric

| Score | Weight | Measures |
|-------|--------|---------|
| Content | 40% | Writing quality, action verbs, quantified achievements |
| Structure | 30% | Logical flow, section ordering, readability |
| ATS | 30% | Keyword density, standard headings, parseable format |
| Overall | — | Weighted average of the three above |

---

## User Stories

| ID | Story | Status |
|----|-------|--------|
| US1 | As a user, I can register a new account | ✅ Done |
| US2 | As a user, I can log in to my account | ✅ Done |
| US3 | As a user, I can log out | ✅ Done |
| US4 | As a user, I can upload my resume and get AI feedback | ✅ Done |
| US5 | As a user, I can see content, structure, ATS and overall scores | ✅ Done |
| US6 | As a user, I can see actionable suggestions to improve my resume | ✅ Done |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `MongoDB connected` not showing | Make sure MongoDB is running: `mongod` |
| `GEMINI_API_KEY` not found | Check `.env` — make sure the key is not commented out with `#` |
| CORS error in browser | Make sure `app.use(cors())` is in `app.js` with no origin restriction |
| Frontend can't reach backend | Backend must be on port 3000; run frontend on a different port e.g. 4000 |
| `Cannot GET /` | Normal — no root route. Use `/UserRegister`, `/UserLogin`, `/ai/feedback` |
| AI analysis timeout | Gemini 2.5 Flash may take 15–30s — wait it out |
| PDF not analysed | Re-export the PDF via Chrome → Print → Save as PDF and try again |

---

## Links

- GitHub: [github.com/M-NOUMAN-QAISER/CVCraft-AI](https://github.com/M-NOUMAN-QAISER/CVCraft-AI)
- Gemini API: [aistudio.google.com](https://aistudio.google.com)
- Node.js: [nodejs.org](https://nodejs.org)
- MongoDB: [mongodb.com](https://mongodb.com)