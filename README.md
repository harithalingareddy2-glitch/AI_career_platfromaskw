# Adaptive AI-Powered Career & Exam Guidance Platform

This is a full-stack web application designed for Hackathon Problem Statement 2. It provides users with personalized AI-generated roadmaps and quizzes that adapt based on their performance scores.

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, Chart.js, React Router
- **Backend**: FastAPI (Python), Motor (Async MongoDB), Google Generative AI (Gemini)
- **Database**: MongoDB

## Core Features Implemented
1. **Onboarding**: Users enter their name and select from goals (GATE, Placements, Govt Exams).
2. **AI Personalization**: Uses the Gemini API to generate a personalized roadmap step and detailed topic explanation based on user's current level (Beginner/Intermediate/Advanced) and previous quiz scores.
3. **Adaptive Quizzes**: Generates 5 MCQ questions for the current topic.
4. **Adaptive Logic**: 
   - Score < 40%: The system lowers the difficulty for the next topic/explanation. Add topic to weak topics.
   - Score > 70%: The system increases the difficulty for the next topic/explanation. Add topic to strong topics.
5. **MongoDB Storage**: Stores user level, quiz scores array, and lists of weak/strong topics.
6. **Dashboard Visualization**: Provides visual feedback components including a Level badge, Progress visual indicators, and a responsive performance trajectory chart (Chart.js) tracking their historical scores.

---

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- MongoDB server running locally on `mongodb://localhost:27017`
- A Google Gemini API Key

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Set up a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set your environment variables in `backend/.env` (Create this file if it doesn't exist):
   ```env
   MONGO_URI=mongodb://localhost:27017
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
5. Run the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   *The backend will be available at `http://localhost:8000`*

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The frontend will typically be accessible at `http://localhost:5173`*

---

## API Endpoints Overview
- `POST /users`: Initializes a new user profile.
- `GET /profile/{user_id}`: Retrieves the user's dashboard data (scores, level, weak/strong topics).
- `POST /generate`: Analyzes the user's profile and calls the Gemini API to construct an adaptive roadmap step, explanation, and 5 MCQs.
- `POST /submit-quiz`: Grades the submitted MCQs, executes the **Adaptive Progression Logic** (adjusting levels based on <40% or >70% thresholds), and records results back to MongoDB.
