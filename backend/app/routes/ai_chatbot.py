
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field

from app.knowledge_base.rag_service import generate_rag_response
from app.routes.auth import get_current_user

router = APIRouter(
    prefix="/api/ai-chatbot",
    tags=["AI Chatbot"]
)


# --------------------------------
# REQUEST MODELS
# --------------------------------

class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    language: str = Field(default="English")


class SegregationRequest(BaseModel):
    waste_item: str = Field(..., min_length=1, max_length=500)
    language: str = Field(default="English")


# --------------------------------
# SUPPORTED LANGUAGES
# --------------------------------

SUPPORTED_LANGUAGES = ["English", "Marathi", "Hindi"]


# --------------------------------
# NORMAL AI CHATBOT
# --------------------------------

@router.post("/chat")
def chat_with_ai(
    request: ChatRequest,
    current_user: dict = Depends(get_current_user)
):
    try:
        if request.language not in SUPPORTED_LANGUAGES:
            raise HTTPException(
                status_code=400,
                detail="Unsupported language"
            )

        answer = generate_rag_response(
            question=request.question,
            language=request.language
        )

        return {
            "success": True,
            "question": request.question,
            "language": request.language,
            "answer": answer,
            "ai_mode": "Gemini + RAG",
            "knowledge_base": "ChromaDB"
        }

    except HTTPException:
        raise

    except Exception as error:
        print("AI Chatbot Error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to generate AI response"
        )


# --------------------------------
# AI WASTE SEGREGATION
# --------------------------------

@router.post("/segregation")
def waste_segregation(
    request: SegregationRequest,
    current_user: dict = Depends(get_current_user)
):
    try:
        if request.language not in SUPPORTED_LANGUAGES:
            raise HTTPException(
                status_code=400,
                detail="Unsupported language"
            )

        prompt = f"""
        You are WasteWise AI, an expert waste segregation assistant.

        Analyze the following waste item:

        Waste Item: {request.waste_item}

        Provide a practical waste segregation recommendation.

        Follow this structure:

        1. Waste Category:
           Identify whether it is Wet Waste, Dry Waste,
           Recyclable Waste, E-Waste, or Hazardous Waste.

        2. Disposal Method:
           Explain how the item should be disposed of.

        3. Recycling:
           Mention whether it can be recycled.

        4. Preparation:
           Explain whether it needs cleaning, drying,
           separation, or special handling.

        5. Environmental Tip:
           Give one useful environmental recommendation.

        Important:
        - Give accurate and practical guidance.
        - Do not classify an item as recyclable if it generally
          cannot be recycled.
        - Mention local collection rules may vary.
        - For batteries, chemicals, medicines and e-waste,
          recommend authorized collection or disposal facilities.
        - Do not suggest mixing hazardous waste with household waste.
        - If the item is unclear, ask the user for clarification.

        Respond completely in {request.language}.
        Use simple language and clear headings.
        """

        answer = generate_rag_response(
            question=prompt,
            language=request.language
        )

        return {
            "success": True,
            "waste_item": request.waste_item,
            "language": request.language,
            "category": "AI Waste Segregation",
            "recommendation": answer,
            "ai_mode": "Gemini + RAG",
            "knowledge_base": "ChromaDB"
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Waste Segregation Error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to generate waste segregation recommendation"
        )
