
from datetime import datetime, timezone, timedelta
from uuid import uuid4
from difflib import SequenceMatcher
import re

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator

from app.database.connection import db
from app.routes.auth import get_current_user

from app.services.notification_service import (
    create_notification,
    notify_role
)

from app.services.nlp_service import (
    analyze_complaint,
    calculate_semantic_similarity
)


router = APIRouter(
    prefix="/api/complaints",
    tags=["Complaint Management"]
)


# =====================================
# REQUEST MODELS
# =====================================

class ComplaintRequest(BaseModel):

    category: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=200)
    description: str = Field(min_length=5, max_length=2000)


class ComplaintStatusRequest(BaseModel):

    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, value):

        value = value.strip().lower()

        allowed_statuses = {
            "pending": "Pending",
            "in progress": "In Progress",
            "resolved": "Resolved"
        }

        if value not in allowed_statuses:
            raise ValueError(
                "Status must be Pending, In Progress or Resolved"
            )

        return allowed_statuses[value]


# =====================================
# TEXT NORMALIZATION
# =====================================

def normalize_text(text: str) -> str:

    text = text.lower().strip()

    text = re.sub(r"[^\w\s]", " ", text)

    text = re.sub(r"\s+", " ", text)

    return text


# =====================================
# BASIC TEXT SIMILARITY
# =====================================

def calculate_similarity(text1: str, text2: str) -> float:

    text1 = normalize_text(text1)
    text2 = normalize_text(text2)

    return SequenceMatcher(
        None,
        text1,
        text2
    ).ratio()


# =====================================
# ADVANCED DUPLICATE DETECTION
# =====================================

def detect_duplicate_complaint(data: ComplaintRequest):

    cutoff_date = (
        datetime.now(timezone.utc) - timedelta(days=7)
    )

    recent_complaints = db.complaints.find({
        "created_at": {
            "$gte": cutoff_date
        }
    }).sort(
        "created_at",
        -1
    )

    new_category = normalize_text(data.category)
    new_location = normalize_text(data.location)

    for existing in recent_complaints:

        existing_category = normalize_text(
            existing.get("category", "")
        )

        existing_location = normalize_text(
            existing.get("location", "")
        )

        # Same category and location
        if (
            new_category == existing_category
            and new_location == existing_location
        ):

            old_description = existing.get(
                "description",
                ""
            )

            # Basic similarity
            text_score = calculate_similarity(
                data.description,
                old_description
            )

            # Gemini semantic similarity
            semantic_score = calculate_semantic_similarity(
                data.description,
                old_description
            )

            similarity = max(
                text_score,
                semantic_score
            )

            # DEBUG OUTPUT
            print("\n========== DUPLICATE CHECK ==========")

            print(
                "Existing Complaint:",
                existing.get("complaint_id")
            )

            print(
                "Category Match:",
                new_category == existing_category
            )

            print(
                "Location Match:",
                new_location == existing_location
            )

            print(
                "Text Similarity:",
                round(text_score * 100, 2),
                "%"
            )

            print(
                "Semantic Similarity:",
                round(semantic_score * 100, 2),
                "%"
            )

            print(
                "Final Similarity:",
                round(similarity * 100, 2),
                "%"
            )

            print("Required Similarity: 82%")

            print("=====================================\n")

            # Duplicate threshold
            if similarity >= 0.82:

                return {
                    "is_duplicate": True,
                    "complaint_id": existing.get("complaint_id"),
                    "status": existing.get("status"),
                    "similarity": round(similarity * 100, 2),
                    "location": existing.get("location")
                }

    return {
        "is_duplicate": False
    }


# =====================================
# 1. CREATE COMPLAINT
# =====================================

@router.post("/create", status_code=201)
async def create_complaint(
    data: ComplaintRequest,
    current_user: dict = Depends(get_current_user)
):

    # STEP 1: DUPLICATE DETECTION

    duplicate = detect_duplicate_complaint(data)

    if duplicate["is_duplicate"]:

        raise HTTPException(
            status_code=409,
            detail={
                "message": (
                    "Possible duplicate complaint detected. "
                    "A similar complaint already exists."
                ),
                "duplicate_complaint_id": duplicate["complaint_id"],
                "existing_status": duplicate["status"],
                "similarity_percentage": duplicate["similarity"],
                "location": duplicate["location"]
            }
        )

    # STEP 2: ADVANCED NLP ANALYSIS

    nlp_result = analyze_complaint(
        data.description
    )

    print(
        "Advanced NLP Analysis:",
        nlp_result
    )

    # STEP 3: CREATE COMPLAINT

    complaint_id = (
        "WW" + uuid4().hex[:8].upper()
    )

    now = datetime.now(timezone.utc)

    complaint = {

        "complaint_id": complaint_id,

        "user_id": str(current_user["_id"]),

        "user_name": current_user["name"],

        "user_email": current_user["email"],

        "category": data.category,

        "location": data.location,

        "description": data.description,

        "ai_category": nlp_result["predicted_category"],

        "sentiment": nlp_result["sentiment"],

        "urgency": nlp_result["urgency"],

        "keywords": nlp_result["keywords"],

        "ai_summary": nlp_result["summary"],

        "status": "Pending",

        "created_at": now,

        "updated_at": now
    }

    db.complaints.insert_one(
        complaint
    )

    print(
        f"New complaint created: {complaint_id}"
    )

    # STEP 4: NOTIFY ADMIN

    try:

        admin_notifications = await notify_role(

            role="admin",

            title="New Complaint Received",

            message=(
                f"{current_user['name']} submitted a new "
                f"{data.category} complaint at {data.location}."
            ),

            notification_type="complaint",

            metadata={
                "complaint_id": complaint_id,
                "status": "Pending",
                "urgency": nlp_result["urgency"]
            }
        )

        print(
            "Admin notifications:",
            len(admin_notifications)
        )

    except Exception as error:

        print(
            "Admin Notification Error:",
            repr(error)
        )

    # STEP 5: NOTIFY STAFF

    try:

        staff_notifications = await notify_role(

            role="staff",

            title="New Complaint Received",

            message=(
                f"New {data.category} complaint received "
                f"at {data.location}."
            ),

            notification_type="complaint",

            metadata={
                "complaint_id": complaint_id,
                "status": "Pending",
                "urgency": nlp_result["urgency"]
            }
        )

        print(
            "Staff notifications:",
            len(staff_notifications)
        )

    except Exception as error:

        print(
            "Staff Notification Error:",
            repr(error)
        )

    # STEP 6: RESPONSE

    return {

        "success": True,

        "message": "Complaint submitted successfully",

        "complaint": {

            "complaint_id": complaint_id,

            "category": data.category,

            "location": data.location,

            "description": data.description,

            "status": "Pending"
        },

        "nlp_analysis": {

            "predicted_category": nlp_result["predicted_category"],

            "sentiment": nlp_result["sentiment"],

            "urgency": nlp_result["urgency"],

            "keywords": nlp_result["keywords"],

            "summary": nlp_result["summary"]
        }
    }


# =====================================
# 2. GET MY COMPLAINTS
# =====================================

@router.get("/my")
def get_my_complaints(
    current_user: dict = Depends(get_current_user)
):

    complaints = list(
        db.complaints.find({
            "user_id": str(current_user["_id"])
        }).sort(
            "created_at",
            -1
        )
    )

    result = []

    for complaint in complaints:

        result.append({

            "complaint_id": complaint["complaint_id"],

            "category": complaint["category"],

            "location": complaint["location"],

            "description": complaint["description"],

            "status": complaint["status"],

            "created_at": complaint["created_at"].isoformat(),

            "ai_category": complaint.get(
                "ai_category",
                "Not analyzed"
            ),

            "sentiment": complaint.get(
                "sentiment",
                "Not analyzed"
            ),

            "urgency": complaint.get(
                "urgency",
                "Not analyzed"
            ),

            "keywords": complaint.get(
                "keywords",
                []
            ),

            "ai_summary": complaint.get(
                "ai_summary",
                ""
            )
        })

    return {
        "success": True,
        "total": len(result),
        "complaints": result
    }


# =====================================
# 3. GET ALL COMPLAINTS
# ADMIN / STAFF
# =====================================

@router.get("/all")
def get_all_complaints(
    current_user: dict = Depends(get_current_user)
):

    if current_user.get("role") not in ["admin", "staff"]:

        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    complaints = list(
        db.complaints.find().sort(
            "created_at",
            -1
        )
    )

    result = []

    for complaint in complaints:

        result.append({

            "complaint_id": complaint["complaint_id"],

            "user_name": complaint["user_name"],

            "user_email": complaint["user_email"],

            "category": complaint["category"],

            "location": complaint["location"],

            "description": complaint["description"],

            "status": complaint["status"],

            "created_at": complaint["created_at"].isoformat(),

            "ai_category": complaint.get(
                "ai_category",
                "Not analyzed"
            ),

            "sentiment": complaint.get(
                "sentiment",
                "Not analyzed"
            ),

            "urgency": complaint.get(
                "urgency",
                "Not analyzed"
            ),

            "keywords": complaint.get(
                "keywords",
                []
            ),

            "ai_summary": complaint.get(
                "ai_summary",
                ""
            )
        })

    return {
        "success": True,
        "total": len(result),
        "complaints": result
    }


# =====================================
# 4. UPDATE COMPLAINT STATUS
# =====================================

@router.patch("/{complaint_id}/status")
async def update_complaint_status(
    complaint_id: str,
    data: ComplaintStatusRequest,
    current_user: dict = Depends(get_current_user)
):

    if current_user.get("role") not in ["admin", "staff"]:

        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    complaint = db.complaints.find_one({
        "complaint_id": complaint_id
    })

    if not complaint:

        raise HTTPException(
            status_code=404,
            detail="Complaint not found"
        )

    old_status = complaint["status"]
    new_status = data.status

    db.complaints.update_one(

        {
            "complaint_id": complaint_id
        },

        {
            "$set": {
                "status": new_status,
                "updated_at": datetime.now(timezone.utc)
            }
        }
    )

    # CITIZEN STATUS NOTIFICATION

    if old_status != new_status:

        try:

            await create_notification(

                user_id=complaint["user_id"],

                title="Complaint Status Updated",

                message=(
                    f"Your complaint {complaint_id} "
                    f"status changed from {old_status} "
                    f"to {new_status}."
                ),

                notification_type="complaint_status",

                metadata={
                    "complaint_id": complaint_id,
                    "old_status": old_status,
                    "new_status": new_status
                }
            )

        except Exception as error:

            print(
                "Status Notification Error:",
                repr(error)
            )

    return {

        "success": True,

        "message": "Complaint status updated successfully",

        "complaint_id": complaint_id,

        "old_status": old_status,

        "status": new_status
    }
