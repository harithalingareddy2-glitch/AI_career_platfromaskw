# Adaptive Learning Platform

This project consists of a React (Vite) frontend and a FastAPI backend. To run the full application locally, you must run both the backend server and the frontend development server simultaneously.

## 🚀 How to Run the Project Locally

### 1. Start the Backend Server
The backend handles the AI generation (Gemini), database connections (MongoDB), and API endpoints.

1. Open a new terminal.
2. Navigate to the `backend` directory from the root of the project:
   ```bash
   cd backend
   ```
3. *(Optional but recommended)* Activate your virtual environment if you have one.
4. Ensure your environment variables are set in `backend/.env` (you need `MONGO_URI` and `GEMINI_API_KEY`).
5. Run the FastAPI development server:
   ```bash
   uvicorn main:app --reload
   ``` 
   *The backend server will start and be available at http://localhost:8000*

---

### 2. Start the Frontend Server
The frontend provides the user interface.

1. Open a **second, separate terminal** (keep the backend terminal running).
2. Navigate to the `frontend` directory from the root of the project:
   ```bash
   cd frontend
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will be accessible at http://localhost:5173* (or another port if 5173 is in use).

### 3. Use the Application
Once both servers are running, open your browser and go to the frontend URL (usually `http://localhost:5173`). The frontend will automatically communicate with the backend on port 8000.

---

> **Note**: For a full list of features and the technology stack, see the main `README.md` in the root directory.
