import json
import re
import math

from difflib import SequenceMatcher

from app.services.gemini_service import client


# =====================================
# TEXT NORMALIZATION
# =====================================

def normalize_text(text: str) -> str:

    text = text.lower().strip()

    text = re.sub(r"[^\w\s]", " ", text)

    text = re.sub(r"\s+", " ", text)

    return text


# =====================================
# SEMANTIC SIMILARITY
# GEMINI EMBEDDINGS
# =====================================

def calculate_semantic_similarity(
    text1: str,
    text2: str
) -> float:

    try:

        response1 = client.models.embed_content(
            model="gemini-embedding-001",
            contents=text1
        )

        response2 = client.models.embed_content(
            model="gemini-embedding-001",
            contents=text2
        )

        vector1 = response1.embeddings[0].values
        vector2 = response2.embeddings[0].values

        dot_product = sum(
            a * b for a, b in zip(vector1, vector2)
        )

        magnitude1 = math.sqrt(
            sum(a * a for a in vector1)
        )

        magnitude2 = math.sqrt(
            sum(b * b for b in vector2)
        )

        if magnitude1 == 0 or magnitude2 == 0:
            return 0.0

        similarity = dot_product / (
            magnitude1 * magnitude2
        )

        return max(0.0, min(1.0, similarity))

    except Exception as error:

        print(
            "Semantic Similarity Error:",
            repr(error)
        )

        # Fallback to lexical similarity
        return SequenceMatcher(
            None,
            normalize_text(text1),
            normalize_text(text2)
        ).ratio()


# =====================================
# AI COMPLAINT ANALYSIS
# =====================================

def analyze_complaint(description: str) -> dict:

    prompt = f"""
You are an advanced NLP complaint analysis system
for WasteWise AI, a smart waste management platform.

Analyze the following citizen complaint.

Complaint:
{description}

Return ONLY valid JSON.

Use exactly these fields:

{{
    "predicted_category": "Wet Waste",
    "sentiment": "Negative",
    "urgency": "High",
    "keywords": ["garbage", "smell", "overflow"],
    "summary": "Short complaint summary"
}}

Rules:

1. predicted_category must be one of:
   - Wet Waste
   - Dry Waste
   - Overflowing Garbage
   - Roadside Waste
   - Uncollected Waste
   - Illegal Dumping
   - Bad Odour
   - Other

2. sentiment must be:
   - Positive
   - Neutral
   - Negative

3. urgency must be:
   - Low
   - Medium
   - High

4. Extract 3 to 6 important keywords.

5. Summary must be short and meaningful.

6. Do not include markdown or explanations.

7. Analyze only the information in the complaint.
"""

    try:

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:

            raise ValueError(
                "Empty Gemini response"
            )

        result_text = response.text.strip()

        # Remove markdown JSON formatting if present
        result_text = re.sub(
            r"^```json\s*",
            "",
            result_text,
            flags=re.IGNORECASE
        )

        result_text = re.sub(
            r"\s*```$",
            "",
            result_text
        )

        result = json.loads(result_text)

        allowed_categories = [
            "Wet Waste",
            "Dry Waste",
            "Overflowing Garbage",
            "Roadside Waste",
            "Uncollected Waste",
            "Illegal Dumping",
            "Bad Odour",
            "Other"
        ]

        allowed_sentiments = [
            "Positive",
            "Neutral",
            "Negative"
        ]

        allowed_urgencies = [
            "Low",
            "Medium",
            "High"
        ]

        predicted_category = result.get(
            "predicted_category",
            "Other"
        )

        sentiment = result.get(
            "sentiment",
            "Neutral"
        )

        urgency = result.get(
            "urgency",
            "Medium"
        )

        keywords = result.get(
            "keywords",
            []
        )

        summary = result.get(
            "summary",
            description[:150]
        )

        # Validate AI output

        if predicted_category not in allowed_categories:
            predicted_category = "Other"

        if sentiment not in allowed_sentiments:
            sentiment = "Neutral"

        if urgency not in allowed_urgencies:
            urgency = "Medium"

        if not isinstance(keywords, list):
            keywords = []

        keywords = [
            str(word)[:50]
            for word in keywords[:6]
        ]

        return {

            "predicted_category": predicted_category,

            "sentiment": sentiment,

            "urgency": urgency,

            "keywords": keywords,

            "summary": str(summary)[:300]
        }

    except Exception as error:

        print(
            "Complaint NLP Analysis Error:",
            repr(error)
        )

        return {

            "predicted_category": "Other",

            "sentiment": "Neutral",

            "urgency": "Medium",

            "keywords": [],

            "summary": description[:150]
        }