from pydantic import BaseModel, Field
from typing import List, Optional

class UserCreate(BaseModel):
    name: str
    goal: str # GATE / Placements / Govt Exams

class UserDB(UserCreate):
    id: str = Field(alias="_id")
    level: str = "Beginner" # Beginner / Intermediate / Advanced
    quiz_scores: List[int] = []
    weak_topics: List[str] = []
    strong_topics: List[str] = []

class QuizAnswer(BaseModel):
    question_id: str
    selected_option: str

class QuizSubmit(BaseModel):
    user_id: str
    answers: List[QuizAnswer]
    topic: str
    correct_answers: dict # Mapping of question_id to correct option for simplified backend grading
