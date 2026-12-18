from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.database.connection import db
from app.routes.auth import get_current_user


router = APIRouter(
    prefix="/api/areas",
    tags=["Area Management"]
)


# -----------------------------
# REQUEST MODELS
# -----------------------------

class AreaRequest(BaseModel):
    name: str = Field(..., min_length=2)
    city: str = Field(default="Pune")
    pincode: str
    latitude: float
    longitude: float
    number_of_bins: int = Field(default=0, ge=0)


class AreaUpdateRequest(BaseModel):
    name: str | None = None
    city: str | None = None
    pincode: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    number_of_bins: int | None = Field(default=None, ge=0)


# -----------------------------
# ADMIN VERIFICATION
# -----------------------------

def verify_admin(current_user):
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )


# -----------------------------
# CREATE AREA
# -----------------------------

@router.post("/create")
async def create_area(
    request: AreaRequest,
    current_user: dict = Depends(get_current_user)
):
    verify_admin(current_user)

    existing_area = db.areas.find_one({
        "name": request.name,
        "city": request.city
    })

    if existing_area:
        raise HTTPException(
            status_code=409,
            detail="Area already exists"
        )

    area_id = f"AREA-{uuid4().hex[:8].upper()}"

    area = {
        "area_id": area_id,
        "name": request.name,
        "city": request.city,
        "pincode": request.pincode,
        "latitude": request.latitude,
        "longitude": request.longitude,
        "number_of_bins": request.number_of_bins,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }

    db.areas.insert_one(area)

    return {
        "success": True,
        "message": "Area created successfully",
        "area": {
            **area,
            "_id": str(area_id),
            "created_at": area["created_at"].isoformat(),
            "updated_at": area["updated_at"].isoformat()
        }
    }


# -----------------------------
# GET ALL AREAS
# -----------------------------

@router.get("/all")
async def get_all_areas(
    current_user: dict = Depends(get_current_user)
):
    verify_admin(current_user)

    areas = list(
        db.areas.find().sort("created_at", -1)
    )

    formatted_areas = []

    for area in areas:
        formatted_areas.append({
            "area_id": area.get("area_id"),
            "name": area.get("name"),
            "city": area.get("city"),
            "pincode": area.get("pincode"),
            "latitude": area.get("latitude"),
            "longitude": area.get("longitude"),
            "number_of_bins": area.get("number_of_bins", 0),
            "created_at": (
                area["created_at"].isoformat()
                if area.get("created_at") else None
            )
        })

    return {
        "success": True,
        "total": len(formatted_areas),
        "areas": formatted_areas
    }


# -----------------------------
# UPDATE AREA
# -----------------------------

@router.put("/{area_id}")
async def update_area(
    area_id: str,
    request: AreaUpdateRequest,
    current_user: dict = Depends(get_current_user)
):
    verify_admin(current_user)

    existing_area = db.areas.find_one({
        "area_id": area_id
    })

    if not existing_area:
        raise HTTPException(
            status_code=404,
            detail="Area not found"
        )

    update_data = request.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No update data provided"
        )

    name = update_data.get(
        "name", existing_area.get("name")
    )

    city = update_data.get(
        "city", existing_area.get("city")
    )

    duplicate = db.areas.find_one({
        "name": name,
        "city": city,
        "area_id": {"$ne": area_id}
    })

    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="Another area with this name already exists"
        )

    update_data["updated_at"] = datetime.now(timezone.utc)

    db.areas.update_one(
        {"area_id": area_id},
        {"$set": update_data}
    )

    return {
        "success": True,
        "message": "Area updated successfully"
    }


# -----------------------------
# DELETE AREA
# -----------------------------

@router.delete("/{area_id}")
async def delete_area(
    area_id: str,
    current_user: dict = Depends(get_current_user)
):
    verify_admin(current_user)

    result = db.areas.delete_one({
        "area_id": area_id
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Area not found"
        )

    return {
        "success": True,
        "message": "Area deleted successfully"
    }