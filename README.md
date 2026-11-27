# Brain vs Banana 🍌

> 😂 **Are You Smarter Than a Banana?**  
> Answer 10 funny questions and prove your brain power against the mighty yellow fruit!

---

## 📖 Project Overview

**Brain vs Banana** is a fun, cartoon-style full-stack MCQ quiz web application. Players enter their name, tackle 10 hilarious brain-teaser questions, receive instant comical feedback and explanations, get scored out of 100 with hilarious intelligence categories, and compete on a persistent top-10 SQLite leaderboard.

### 🌟 Key Features
- **10 Funny Cartoon MCQs**: Witty questions with instant feedback, comic explanations, and visual badges.
- **Immediate Answer Feedback**: Green highlight for correct answers, red shake for incorrect options, and locked inputs to prevent double-answering.
- **Banana Intelligence Categories**:
  - `100`: 👑 Banana Professor
  - `80-99`: 🤣 Meme Master
  - `60-79`: 😎 Comedy Ninja
  - `40-59`: 🐸 Frog Genius
  - `0-39`: 🥔 Potato Mode
- **Persistent SQLite Leaderboard**: High scores saved to SQLite database with top 10 rankings (🥇 1st, 🥈 2nd, 🥉 3rd).
- **Audio Feedback**: Playful cartoon sound effects (pops, victory fanfare, comic buzzers) with mute toggle.
- **Dual Runtime Support**:
  - **Python / Flask** backend (`backend/app.py`, `backend/routes.py`, `backend/database.py`, `backend/models.py`)
  - **Node.js / Express / Vite** full-stack engine (`server.ts`, React + Tailwind frontend)

---

## 📁 Project Structure

```
BrainVsBanana/
│
├── frontend/
│   ├── index.html            # Landing / Name entry page
│   ├── quiz.html             # 10-Question MCQ Quiz page
│   ├── result.html           # Result & Score summary page
│   ├── leaderboard.html      # Hall of Fame Leaderboard page
│   │
│   ├── css/
│   │   ├── style.css         # Cartoon theme, base styles, animations
│   │   ├── quiz.css          # Quiz layout, option cards, feedback banners
│   │   └── result.css        # Score circle, leaderboard table styles
│   │
│   └── js/
│       ├── app.js            # Home page controller & validation
│       ├── quiz.js           # Quiz question flow & scoring logic
│       ├── result.js         # Result evaluation & score saving
│       ├── leaderboard.js    # Leaderboard fetch & render
│       └── questions.js      # 10 Cartoon question dataset
│
├── backend/
│   ├── app.py                # Main Flask application & static file server
│   ├── routes.py             # REST API blueprint (/api/scores)
│   ├── database.py           # SQLite connection & schema initialization
│   ├── models.py             # ScoreModel database operations
│   └── requirements.txt      # Python dependencies (Flask, gunicorn)
│
├── database/
│   └── quiz.db               # SQLite database file
│
├── src/                      # Modern React & Tailwind frontend
│   ├── components/           # Home, Quiz, Result, Leaderboard, Sound components
│   ├── data/                 # Question dataset
│   ├── utils/                # Web Audio sound synthesizer
│   ├── App.tsx               # Main application component
│   └── types.ts              # TypeScript interfaces
│
├── server.ts                 # Full-stack Node/Express server & API
├── package.json              # Node dependencies & scripts
├── README.md                 # Project documentation
└── .gitignore                # Git ignore configuration
```

---

## 🚀 API Endpoints

### 1. Save Player Score
- **URL**: `POST /api/scores`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "player_name": "Chandana",
    "score": 90
  }
  ```
- **Response** (`201 Created`):
  ```json
  {
    "message": "Score saved successfully"
  }
  ```

### 2. Get Top 10 Leaderboard
- **URL**: `GET /api/scores`
- **Response** (`200 OK`):
  ```json
  [
    {
      "id": 1,
      "player_name": "Chandana",
      "score": 100,
      "created_at": "2026-08-18 05:10:41"
    },
    {
      "id": 2,
      "player_name": "Rahul",
      "score": 90,
      "created_at": "2026-08-18 05:10:41"
    }
  ]
  ```

---

## 🛠️ How to Run Locally

### Option A: Running with Python & Flask

1. **Navigate to the project root and create a virtual environment**:
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install Python dependencies**:
   ```bash
   pip install -r backend/requirements.txt
   ```

3. **Start the Flask server**:
   ```bash
   python backend/app.py
   ```
   Open `http://localhost:5000` in your browser.

---

### Option B: Running with Node.js & Express / Vite

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## 🌐 Public Cloud Deployment (e.g. Render / Cloud Run / Railway)

### Deploying Python Flask on Render:
- **Environment**: Python 3
- **Build Command**:
  ```bash
  pip install -r backend/requirements.txt
  ```
- **Start Command**:
  ```bash
  gunicorn --chdir backend app:app
  ```

### Deploying Node.js Full-Stack on Render / Cloud Run:
- **Environment**: Node.js
- **Build Command**:
  ```bash
  npm run build
  ```
- **Start Command**:
  ```bash
  npm start
  ```

---

## 📜 License
MIT License. Have fun and may your brain reign supreme over the banana! 🍌🧠
