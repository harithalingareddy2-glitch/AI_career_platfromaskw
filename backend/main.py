from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uuid
import io
import PyPDF2
import uuid

from models import UserCreate, UserDB, QuizSubmit
from database import users_collection
from gemini_utils import generate_roadmap_and_quiz, chat_with_gemini, analyze_resume_with_gemini

app = FastAPI(title="Adaptive Learning Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenerateRequest(BaseModel):
    user_id: str

class ChatRequest(BaseModel):
    user_id: str
    message: str

@app.post("/users")
async def create_user(user: UserCreate):
    user_id = str(uuid.uuid4())
    new_user = UserDB(**user.model_dump(), _id=user_id)
    await users_collection.insert_one(new_user.model_dump(by_alias=True))
    return {"user_id": user_id, "message": "User created successfully"}

@app.get("/profile/{user_id}")
async def get_profile(user_id: str):
    user = await users_collection.find_one({"_id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.post("/generate")
async def generate_path(req: GenerateRequest):
    user = await users_collection.find_one({"_id": req.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    goal = user.get("goal")
    level = user.get("level")
    scores = user.get("quiz_scores", [])
    
    prev_perf = f"Average score: {sum(scores)/len(scores):.2f}%" if scores else "First time user"
    
    data = await generate_roadmap_and_quiz(goal=goal, level=level, previous_performance=prev_perf)
    return data

@app.post("/submit-quiz")
async def submit_quiz(submit: QuizSubmit):
    user = await users_collection.find_one({"_id": submit.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    correct_count = 0
    total = len(submit.correct_answers)
    
    for answer in submit.answers:
        if submit.correct_answers.get(answer.question_id) == answer.selected_option:
            correct_count += 1
            
    score_percentage = (correct_count / total) * 100 if total > 0 else 0
    
    # Adaptive Logic
    current_level = user.get("level", "Beginner")
    weak_topics = user.get("weak_topics", [])
    strong_topics = user.get("strong_topics", [])
    
    if score_percentage < 40:
        if submit.topic not in weak_topics:
            weak_topics.append(submit.topic)
        if submit.topic in strong_topics:
            strong_topics.remove(submit.topic)
        current_level = "Beginner"
    elif score_percentage <= 70:
        if submit.topic in weak_topics:
            weak_topics.remove(submit.topic)
        if submit.topic in strong_topics:
            strong_topics.remove(submit.topic)
        current_level = "Intermediate"
    else: # score > 70
        if submit.topic not in strong_topics:
            strong_topics.append(submit.topic)
        if submit.topic in weak_topics:
            weak_topics.remove(submit.topic)
        current_level = "Advanced"
            
    # Update DB
    await users_collection.update_one(
        {"_id": submit.user_id},
        {
            "$push": {"quiz_scores": score_percentage},
            "$set": {
                "level": current_level,
                "weak_topics": weak_topics,
                "strong_topics": strong_topics
            }
        }
    )
    
    return {
        "score": score_percentage,
        "correct_count": correct_count,
        "total": total,
        "new_level": current_level,
        "message": "Quiz submitted successfully"
    }

@app.post("/chat")
async def chat_endpoint(req: ChatRequest):
    user = await users_collection.find_one({"_id": req.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    goal = user.get("goal", "Learning")
    level = user.get("level", "Beginner")
    context = f"The user is aiming for {goal} at a {level} level."
    
    reply = await chat_with_gemini(req.message, context)
    return reply

@app.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...), user_id: str = Form(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    user = await users_collection.find_one({"_id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    try:
        # Read the file content
        content = await file.read()
        
        try:
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
            resume_text = ""
            for page in pdf_reader.pages:
                text = page.extract_text()
                if text:
                    resume_text += text + "\n"
        except Exception as pdf_e:
            raise HTTPException(status_code=400, detail="Could not read the PDF file. It may be corrupted or password protected.")
            
        if not resume_text.strip():
            raise HTTPException(status_code=400, detail="No readable text found in the PDF. Please upload a text-based PDF rather than an image scan.")
            
        goal = user.get("goal", "Career Preparation")
        analysis_result = await analyze_resume_with_gemini(resume_text, goal)
        
        if not analysis_result.get("success"):
            raise HTTPException(status_code=500, detail="Failed to analyze resume with AI.")
            
        return {"filename": file.filename, "analysis": analysis_result["analysis"]}
        
    except Exception as e:
        import traceback
        print(f"Error processing resume upload: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")
