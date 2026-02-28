import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# Setup the model with JSON output
model = genai.GenerativeModel('gemini-2.5-flash', generation_config={"response_mime_type": "application/json"})

async def generate_roadmap_and_quiz(goal: str, level: str, previous_performance: str = ""):
    prompt = f"""
    You are an expert career and exam guidance counselor. 
    A user wants to prepare for: {goal}
    Their current level is: {level}.
    {f'Previous Performance Context: {previous_performance}' if previous_performance else ''}
    
    Tasks:
    1. Provide a comprehensive list of topic names forming a roadmap for their goal (from current level to mastering the goal). There should be 5-7 string items in the roadmap array.
    2. Choose the FIRST topic from that roadmap appropriate for their immediate next step. We will focus this session entirely on that topic.
    3. Provide a detailed explanation of that chosen topic. Make it simpler if they are Beginner or struggled previously. Make it more advanced if they are Intermediate/Advanced.
    4. Generate 5 Multiple Choice Questions (MCQs) to test their understanding of this specific topic. Provide 4 options for each question (A, B, C, D) and the correct answer.

    Return the response STRICTLY as a JSON object with this exact structure:
    {{
        "full_roadmap": ["Topic 1", "Topic 2", "Topic 3", "Topic 4", "Topic 5"],
        "roadmap_step": "string (the specific chosen topic name)",
        "explanation": "string (detailed explanation)",
        "quiz": [
            {{
                "id": "q1",
                "question": "string",
                "options": {{
                    "A": "string",
                    "B": "string",
                    "C": "string",
                    "D": "string"
                }},
                "correct_option": "A|B|C|D"
            }}
        ]
    }}
    """
    
    response = model.generate_content(prompt)
    try:
        data = json.loads(response.text)
        return data
    except Exception as e:
        print(f"Error parsing Gemini response: {e}")
        print("Raw response:", response.text)
        # Fallback response
        return {
            "full_roadmap": ["Basics", "Intermediate Concepts", "Advanced Topics"],
            "roadmap_step": "Basics of " + goal,
            "explanation": "We encountered an issue generating your custom path. Please try again.",
            "quiz": []
        }

async def chat_with_gemini(message: str, context: str = ""):
    try:
        chat_model = genai.GenerativeModel('gemini-2.5-flash')
        prompt = f"""
        You are PathFinder AI, an expert exam preparation and career guidance assistant.
        {f'User Context: {context}' if context else ''}
        
        User Query: {message}
        
        Respond directly, concisely, and helpfully.
        """
        response = await chat_model.generate_content_async(prompt)
        
        # Verify response text exists to avoid StopCandidate exceptions
        text = response.text if hasattr(response, 'text') else "I have formulated an answer but could not display it. Please try asking again in a different way."
        return {"reply": text}
    except Exception as e:
        print(f"Error in chat_with_gemini: {e}")
        error_msg = str(e)
        if "API_KEY_INVALID" in error_msg or "API key not valid" in error_msg:
            return {"reply": "It looks like the Gemini API Key is invalid or missing! Please add your valid Google Gemini API Key to the `backend/.env` file and restart the backend server."}
        return {"reply": "I apologize, but I am having trouble connecting to my neural network right now. Please try again."}

async def analyze_resume_with_gemini(resume_text: str, user_goal: str):
    try:
        prompt = f"""
        You are an expert technical recruiter and career coach.
        The user's ultimate career goal is: {user_goal}
        
        Analyze the following resume text extracted from their PDF:
        ---
        {resume_text}
        ---
        
        Provide constructive feedback assuming they are preparing for interviews related to their goal.
        Return the response STRICTLY as a JSON object with this exact structure:
        {{
            "strengths": ["Strength 1", "Strength 2", "Strength 3"],
            "areas_for_improvement": ["Improvement 1", "Improvement 2", "Improvement 3"],
            "recommended_interview_prep": ["Tip 1", "Tip 2", "Tip 3", "Tip 4"],
            "potential_questions_to_expect": ["Question 1", "Question 2", "Question 3"]
        }}
        """
        response = await model.generate_content_async(prompt)
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:]
        if text.endswith("```"):
            text = text[:-3]
        
        data = json.loads(text.strip())
        return {"success": True, "analysis": data}
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Error analyzing resume: {e}")
        return {"success": False, "error": str(e)}
