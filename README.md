# ALDST - AI Learning and Dyslexia Support Tool

ALDST is a full-stack web application designed to help ADHD and dyslexia learners study with less cognitive overload. It converts pasted text or readable PDFs into simplified notes, summaries, key points, flashcards, quiz questions, guided reading, translation, browser audio, history, analytics, and exportable study material.

This is a professional semester project built with a deployable React + FastAPI architecture.

## Key Features

- User signup and login with JWT authentication
- Dashboard with recent sessions and learning progress
- Text and PDF-based study session creation
- Groq-powered AI study notes generation
- Simplified notes, short summaries, key points, flashcards, and quiz questions
- Focus Mode for flashcard-based learning
- Guided Reading Mode for one-sentence-at-a-time reading
- Synchronized browser audio with sentence tracking
- Translation using Groq without DeepL, Google, Azure, or card-based providers
- Browser speech synthesis for audio-assisted study
- Session history with search and completion status
- Export study material as PDF, Markdown, or TXT
- User comfort settings for language, font size, and reading style
- Basic analytics for sessions, completion, progress, reading style, and translation usage
- Deployment-ready frontend/backend split

## Accessibility-Focused Design

ALDST is built around low cognitive load:

- short text blocks
- clear spacing
- one-card focus mode
- one-sentence guided reading
- larger readable text
- warm pastel interface
- dark mode in focused reading views
- browser-based read-aloud support
- translation support for multilingual review

The application is a learning support tool, not a medical diagnosis system.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Auth | JWT |
| Local Database | SQLite |
| Production Database | PostgreSQL / Supabase-ready |
| AI Provider | Groq |
| Translation | Groq, optional local Argos mode |
| Audio | Browser SpeechSynthesis API |
| Deployment Target | Vercel frontend + Render backend |

## Project Structure

```text
ALDST/
+-- backend/
|   +-- app/
|   |   +-- routers/
|   |   +-- services/
|   |   +-- models.py
|   |   +-- schemas.py
|   |   +-- database.py
|   |   +-- main.py
|   +-- scripts/
|   +-- requirements.txt
|   +-- .env.example
+-- frontend/
|   +-- src/
|   |   +-- components/
|   |   +-- pages/
|   |   +-- services/
|   |   +-- styles.css
|   +-- package.json
|   +-- .env.example
+-- DEPLOYMENT.md
+-- README.md
```

## Local Setup

Use two separate PowerShell terminals: one for the backend and one for the frontend.

### 1. Backend Setup

```powershell
cd "D:\4th Semester\SE\backend"
python -m venv .venv
.\.venv\Scripts\activate
python -m pip install -r requirements.txt
copy .env.example .env
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8010
```

Backend URLs:

```text
http://127.0.0.1:8010
http://127.0.0.1:8010/docs
http://127.0.0.1:8010/api/health/config
```

### 2. Frontend Setup

```powershell
cd "D:\4th Semester\SE\frontend"
npm install
copy .env.example .env
npm run dev -- --host 127.0.0.1 --port 5173
```

Frontend URL:

```text
http://127.0.0.1:5173
```

## Environment Variables

### Backend `.env`

Create `backend/.env` from `backend/.env.example`.

```env
DATABASE_URL=sqlite:///./aldst.db
SECRET_KEY=change-this-secret-key-before-deployment
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
FRONTEND_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
AI_PROVIDER=groq
HF_API_TOKEN=
HF_MODEL=Qwen/Qwen2.5-7B-Instruct
HF_TTS_MODEL=facebook/mms-tts-eng
USE_HF_AI=false
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=llama-3.1-8b-instant
TRANSLATION_PROVIDER=groq
```

For local demo without Groq AI generation, use:

```env
AI_PROVIDER=fallback
```

For deployment, use:

```env
AI_PROVIDER=groq
TRANSLATION_PROVIDER=groq
```

Never commit a real `.env` file or real API keys.

### Frontend `.env`

Create `frontend/.env` from `frontend/.env.example`.

```env
VITE_API_URL=http://127.0.0.1:8010/api
```

For deployment, replace it with:

```env
VITE_API_URL=https://your-backend-url/api
```

## Translation

ALDST uses Groq for deployed translation. It does not use DeepL, Google Translate, Azure Translator, or billing/card-based translation providers.

Supported target languages:

- Urdu
- Arabic
- French
- Spanish
- German

Translation uses the generated study material only:

- title
- simplified notes
- summary
- key points
- flashcards
- quiz questions

It does not translate raw uploaded PDF/input text.

## Audio

ALDST uses the browser SpeechSynthesis API. No paid TTS provider is required.

Audio is available in:

- Study Workspace audio script playback
- Focus Mode card read-aloud
- Guided Reading Mode sentence-by-sentence playback

Audio quality depends on the browser and installed system voices.

## Demo Flow

1. Sign up.
2. Log in.
3. Open Dashboard.
4. Create a new study session from pasted text or a readable PDF.
5. Generate simplified notes and flashcards.
6. Open Focus Mode and complete cards.
7. Open Guided Reading Mode and read sentence by sentence.
8. Enable Play with Audio in Guided Reading Mode.
9. Translate generated study material.
10. Open History.
11. Export a session as PDF, Markdown, or TXT.
12. Open Settings and adjust preferences.
13. Check Analytics.
14. Log out.

## Quality Checks

Run these before pushing or deploying.

### Backend

```powershell
cd "D:\4th Semester\SE\backend"
python -m compileall app
python -c "from app.main import app; print(app.title, len(app.routes))"
```

Expected output includes:

```text
ALDST API
```

Check safe backend config:

```powershell
Invoke-RestMethod http://127.0.0.1:8010/api/health/config
```

Expected response shape:

```json
{
  "groq_configured": true,
  "ai_provider": "groq",
  "translation_provider": "groq",
  "database_url_configured": true
}
```

### Frontend

```powershell
cd "D:\4th Semester\SE\frontend"
npm run build
```

## Deployment Overview

Recommended deployment:

- Backend: Render Web Service
- Frontend: Vercel
- Database: Supabase PostgreSQL

Official references:

- Render FastAPI deployment: https://render.com/docs/deploy-fastapi
- Vercel project import: https://vercel.com/docs/getting-started-with-vercel/import
- Vercel build settings: https://vercel.com/docs/deployments/configure-a-build
- Supabase connection strings: https://supabase.com/docs/reference/postgres/connection-strings
- Vite environment variables: https://vite.dev/guide/env-and-mode.html

## Render Backend Settings

Create a Render Web Service from this repository.

```text
Root Directory: backend
Language: Python 3
Build Command: pip install -r requirements.txt
Start Command: python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

Render environment variables:

```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:PORT/DATABASE
SECRET_KEY=use-a-long-random-secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
FRONTEND_ORIGIN=https://your-vercel-app.vercel.app
GROQ_API_KEY=your-valid-groq-key
GROQ_MODEL=llama-3.1-8b-instant
AI_PROVIDER=groq
TRANSLATION_PROVIDER=groq
USE_HF_AI=false
HF_API_TOKEN=
HF_MODEL=Qwen/Qwen2.5-7B-Instruct
HF_TTS_MODEL=facebook/mms-tts-eng
```

If using Supabase, convert the connection string to SQLAlchemy psycopg format:

```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:PORT/DATABASE
```

## Vercel Frontend Settings

Create a Vercel project from this repository.

```text
Framework Preset: Vite
Root Directory: frontend
Build Command: npm run build
Output Directory: dist
```

Vercel environment variable:

```env
VITE_API_URL=https://your-render-backend.onrender.com/api
```

After Vercel deployment, update Render:

```env
FRONTEND_ORIGIN=https://your-vercel-app.vercel.app
```

Then redeploy/restart the backend.

## GitHub Upload Steps

From the project root:

```powershell
cd "D:\4th Semester\SE"
git status
git add .
git commit -m "Prepare ALDST for deployment"
git branch -M main
```

Create a new empty repository on GitHub. Do not add a README from GitHub because this project already has one.

Then connect and push:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/aldst.git
git push -u origin main
```

If a remote already exists:

```powershell
git remote -v
git remote set-url origin https://github.com/YOUR_USERNAME/aldst.git
git push -u origin main
```

## Important Notes

- Do not commit `.env` files.
- Do not commit API keys.
- Use text-based PDFs only; scanned image PDFs need OCR before upload.
- The app is a learning support tool, not a replacement for teachers or verified course material.
- Browser audio depends on browser and system voice support.
- Translation and AI generation require a valid Groq API key in deployment.

## Final Deployment Checklist

- Backend compile check passes.
- Frontend build passes.
- GitHub repository contains project files.
- Render backend deploys successfully.
- `/api/health/config` works on Render.
- Vercel frontend deploys successfully.
- Vercel `VITE_API_URL` points to Render backend `/api`.
- Render `FRONTEND_ORIGIN` points to Vercel frontend URL.
- Signup/login work live.
- Study generation works live.
- Translation works live.
- Guided Reading Mode works live.
- Export works live.
