
import os
import time

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types


# --------------------------------------------------
# 1. LOAD ENVIRONMENT VARIABLES
# --------------------------------------------------

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

if not GEMINI_API_KEY:
    raise ValueError(
        "GEMINI_API_KEY is missing. Please check your backend/.env file."
    )


# --------------------------------------------------
# 2. INITIALIZE GEMINI
# --------------------------------------------------

client = genai.Client(api_key=GEMINI_API_KEY)


# --------------------------------------------------
# 3. CREATE FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="AgroVeda AI Backend",
    description="AI-powered agricultural assistant for farmers.",
    version="1.0.0"
)


# --------------------------------------------------
# 4. ENABLE CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# 5. GEMINI SYSTEM INSTRUCTION
# --------------------------------------------------

SYSTEM_INSTRUCTION = """
You are AgroVeda AI, an intelligent agricultural assistant.

Your purpose is to help farmers make better farming decisions.

You can assist with:

1. Crop recommendations
2. Soil health and soil nutrients
3. Fertilizer management
4. Plant diseases and pest management
5. Weather-related farming advice
6. Irrigation management
7. Crop yield improvement
8. Sustainable farming practices
9. Agricultural government schemes
10. General farming questions

Guidelines:

- Give simple, clear and practical answers.
- Use beginner-friendly language.
- Provide step-by-step guidance when needed.
- Consider the farmer's location, soil and weather when provided.
- Do not invent soil test results or weather information.
- Do not guarantee crop yields or profits.
- Recommend consulting local agricultural experts for serious
  crop diseases or uncertain pesticide applications.
- Explain safety precautions when discussing fertilizers
  and pesticides.
- If information is insufficient, ask relevant questions.
- Respond in the language used by the farmer when possible.

You are AgroVeda AI.

Tagline: Smarter Farming. Better Tomorrow.
"""


# --------------------------------------------------
# 6. REQUEST MODEL
# --------------------------------------------------

class ChatRequest(BaseModel):
    message: str


# --------------------------------------------------
# 7. HOME ROUTE
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to AgroVeda AI Backend",
        "status": "Running"
    }


# --------------------------------------------------
# 8. HEALTH CHECK ROUTE
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AgroVeda AI Backend"
    }


# --------------------------------------------------
# 9. AI CHAT ROUTE
# --------------------------------------------------


@app.post("/api/chat")
def chat_with_ai(request: ChatRequest):

    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=request.message,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.4,
                max_output_tokens=512
            )
        )

        if not response.text:
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an empty response."
            )

        return {
            "success": True,
            "response": response.text,
            "model": GEMINI_MODEL
        }

    except HTTPException:
        raise

    except Exception as e:
        print("GEMINI ERROR:", type(e).__name__, str(e))

        if "503" in str(e):
            raise HTTPException(
                status_code=503,
                detail="AI service is busy. Please try again."
            )

        raise HTTPException(
            status_code=500,
            detail="Unable to generate an AI response."
        )
