import os
from dotenv import load_dotenv
from google import genai

# Load environment variables
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing in .env file")

# Initialize Gemini client
client = genai.Client(api_key=API_KEY)


def generate_ai_response(question: str, language: str = "English") -> str:
    """
    Generate AI-powered waste management responses
    using Google Gemini.
    """

    prompt = f"""
    You are WasteWise AI, an intelligent waste management assistant.

    Your role is to help citizens understand waste management
    and environmental protection.

    Topics you can explain:
    - Waste management
    - Waste segregation
    - Recycling
    - Composting
    - Plastic waste reduction
    - Waste collection
    - Environmental protection
    - Garbage complaints
    - WasteWise AI project features

    Instructions:
    1. Give clear and helpful answers.
    2. Use simple language.
    3. Give practical examples wherever useful.
    4. Keep answers relevant to waste management.
    5. Do not invent real-time municipal data.
    6. If information is unavailable, clearly mention it.
    7. Support the requested language.

    Response Language: {language}

    User Question:
    {question}
    """

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:
            return "Sorry, I could not generate a response. Please try again."

        return response.text.strip()

    except Exception as error:
        print("Gemini API Error:", str(error))
        return (
            "Sorry, WasteWise AI is temporarily unable to process "
            "your question. Please try again later."
        )


if __name__ == "__main__":
    answer = generate_ai_response(
        "What is waste segregation?",
        "English"
    )

    print("\nWasteWise AI Response")
    print("---------------------")
    print(answer)