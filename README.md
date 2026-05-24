# ALDST - AI Learning and Dyslexia Support Tool

ALDST is a full-stack web application designed to support ADHD and dyslexia learners by reducing cognitive overload during studying. It transforms long or complex learning material into structured, simplified, and interactive study formats such as summaries, key points, flashcards, quizzes, guided reading, translation support, and audio-assisted learning.

The system is designed as a cognitive accessibility-focused learning tool that helps students process information in smaller, more manageable chunks.

---

## Key Features

- User authentication using JWT
- Dashboard showing study sessions and progress
- Text and readable PDF-based study creation
- AI-generated study material (summaries, notes, key points)
- Flashcards and quiz questions for active recall
- Focus Mode for structured flashcard learning
- Guided Reading Mode (sentence-by-sentence reading)
- Synchronized text + audio playback
- Multilingual translation support (Urdu, Arabic, French, Spanish, German)
- Browser-based text-to-speech (SpeechSynthesis API)
- Study history with search and filtering
- Export study sessions (PDF, Markdown, TXT)
- User preferences (language, font size, reading style)
- Basic analytics (sessions, progress, usage patterns)

---

## Accessibility-Focused Design

ALDST is built around reducing cognitive load and improving focus for neurodivergent learners.

Key design principles include:

- Short, structured content blocks
- One-step-at-a-time learning flow
- Focus-based reading and flashcard modes
- Sentence-level guided reading
- Reduced visual clutter during study sessions
- Larger and readable text styles
- Dark mode support for reading comfort
- Audio-assisted learning for comprehension support
- Multilingual support for better accessibility

This application is intended as a learning support tool and not a medical or diagnostic system.

---

## Tech Stack

| Layer | Technology |
|------|------------|
| Frontend | React, Vite, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Authentication | JWT |
| Database | SQLite (development), PostgreSQL (production-ready) |
| AI Provider | Groq API (with fallback support) |
| Translation | Groq, optional local Argos Translate |
| Audio | Browser SpeechSynthesis API |

---

## Project Structure

```text
ALDST/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── services/
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── database.py
│   │   └── main.py
│   ├── scripts/
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles.css
│   ├── package.json
│   └── .env.example
│
└── README.md
