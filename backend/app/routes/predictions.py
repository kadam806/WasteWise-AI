from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.ml.predict import predict_waste
from app.routes.auth import get_current_user
from app.database.connection import db


router = APIRouter(
    prefix="/api/predictions",
    tags=["Waste Predictions"]
)


# =====================================
# REQUEST MODELS
# =====================================

class PredictionRequest(BaseModel):
    number_of_bins: int = Field(gt=0)


class AreaPredictionRequest(BaseModel):
    area_id: str = Field(min_length=1)


# =====================================
# ACCESS CHECK
# =====================================

def verify_prediction_access(current_user):

    if current_user.get("role") not in ["admin", "staff"]:
        raise HTTPException(
            status_code=403,
            detail="Only admin and staff can access predictions"
        )


# =====================================
# HELPER: SAVE PREDICTION
# =====================================

def create_area_prediction(area):

    number_of_bins = area.get("number_of_bins", 0)

    if not isinstance(number_of_bins, (int, float)) or number_of_bins <= 0:
        raise ValueError("Invalid street bin count")

    result = predict_waste(int(number_of_bins))

    record = {
        "prediction_id": "PRED-" + uuid4().hex[:10].upper(),
        "area_id": area.get("area_id"),
        "area_name": area.get("name", "Unknown"),
        "city": area.get("city", ""),
        "number_of_bins": int(number_of_bins),
        "predicted_waste_tpd": result["predicted_waste_tpd"],
        "collection_priority": result["collection_priority"],
        "unit": result["unit"],
        "generated_at": datetime.now(timezone.utc)
    }

    # IMPORTANT:
    # Insert a copy so MongoDB does not add ObjectId
    # to the original record returned by this function.
    db.predictions.insert_one(record.copy())

    return record


# =====================================
# NORMAL PREDICTION
# =====================================

@router.post("/predict")
def predict_waste_api(
    request: PredictionRequest,
    current_user: dict = Depends(get_current_user)
):

    verify_prediction_access(current_user)

    try:

        result = predict_waste(request.number_of_bins)

        record = {
            "prediction_id": "PRED-" + uuid4().hex[:10].upper(),
            "number_of_bins": result["number_of_bins"],
            "predicted_waste_tpd": result["predicted_waste_tpd"],
            "collection_priority": result["collection_priority"],
            "unit": result["unit"],
            "generated_at": datetime.now(timezone.utc)
        }

        db.predictions.insert_one(record.copy())

        return {
            "success": True,
            "message": "Prediction generated successfully",
            "data": {
                **result,
                "prediction_id": record["prediction_id"],
                "generated_at": record["generated_at"].isoformat()
            }
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        print("Prediction Error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate prediction"
        )


# =====================================
# AREA-WISE PREDICTION
# =====================================

@router.post("/predict-area")
def predict_area_waste(
    request: AreaPredictionRequest,
    current_user: dict = Depends(get_current_user)
):

    verify_prediction_access(current_user)

    try:

        area = db.areas.find_one({
            "area_id": request.area_id
        })

        if not area:
            raise HTTPException(
                status_code=404,
                detail="Area not found"
            )

        record = create_area_prediction(area)

        return {
            "success": True,
            "message": "Area-wise prediction generated successfully",
            "data": {
                **record,
                "generated_at": record["generated_at"].isoformat()
            }
        }

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        print("Area Prediction Error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate area prediction"
        )


# =====================================
# BULK PREDICTION
# =====================================

@router.post("/predict-all")
def predict_all_areas(
    current_user: dict = Depends(get_current_user)
):

    verify_prediction_access(current_user)

    areas = list(db.areas.find({}))

    predictions = []
    skipped_areas = []

    for area in areas:

        try:

            record = create_area_prediction(area)

            record["generated_at"] = (
                record["generated_at"].isoformat()
            )

            predictions.append(record)

        except (ValueError, TypeError) as error:

            skipped_areas.append({
                "area_name": area.get("name", "Unknown"),
                "reason": str(error)
            })

        except Exception as error:

            print("Bulk Prediction Error:", error)

            skipped_areas.append({
                "area_name": area.get("name", "Unknown"),
                "reason": "Prediction could not be generated"
            })

    predictions.sort(
        key=lambda item: item["predicted_waste_tpd"],
        reverse=True
    )

    total_waste = round(
        sum(
            item["predicted_waste_tpd"]
            for item in predictions
        ),
        2
    )

    priority_summary = {
        "high": sum(
            1 for p in predictions
            if p["collection_priority"] == "High"
        ),
        "medium": sum(
            1 for p in predictions
            if p["collection_priority"] == "Medium"
        ),
        "low": sum(
            1 for p in predictions
            if p["collection_priority"] == "Low"
        )
    }

    return {
        "success": True,
        "message": "Bulk prediction completed",
        "total_areas": len(areas),
        "processed_areas": len(predictions),
        "skipped_count": len(skipped_areas),
        "total_predicted_waste_tpd": total_waste,
        "highest_waste_area": predictions[0] if predictions else None,
        "priority_summary": priority_summary,
        "predictions": predictions,
        "skipped_areas": skipped_areas
    }


# =====================================
# PREDICTION HISTORY
# =====================================

@router.get("/history")
def get_prediction_history(
    current_user: dict = Depends(get_current_user)
):

    verify_prediction_access(current_user)

    try:

        predictions = list(
            db.predictions.find(
                {},
                {"_id": 0}
            ).sort(
                "generated_at", -1
            ).limit(100)
        )

        for prediction in predictions:

            if prediction.get("generated_at"):
                prediction["generated_at"] = (
                    prediction["generated_at"].isoformat()
                )

        return {
            "success": True,
            "total": len(predictions),
            "predictions": predictions
        }

    except Exception as error:

        print("History Error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch prediction history"
        )


# =====================================
# PREDICTION ANALYTICS
# =====================================

@router.get("/analytics")
def get_prediction_analytics(
    current_user: dict = Depends(get_current_user)
):

    verify_prediction_access(current_user)

    try:

        records = list(
            db.predictions.find(
                {},
                {"_id": 0}
            ).sort(
                "generated_at", -1
            )
        )

        total_predictions = len(records)

        total_waste = round(
            sum(
                float(p.get("predicted_waste_tpd", 0))
                for p in records
            ),
            2
        )

        average_waste = round(
            total_waste / total_predictions,
            2
        ) if total_predictions else 0

        # Priority distribution
        priority_summary = {
            "high": 0,
            "medium": 0,
            "low": 0
        }

        # Area-wise aggregation
        area_summary = {}

        for prediction in records:

            priority = str(
                prediction.get("collection_priority", "")
            ).lower()

            if priority in priority_summary:
                priority_summary[priority] += 1

            area_name = prediction.get(
                "area_name", "Manual Prediction"
            )

            waste = float(
                prediction.get("predicted_waste_tpd", 0)
            )

            if area_name not in area_summary:

                area_summary[area_name] = {
                    "area_name": area_name,
                    "city": prediction.get("city", ""),
                    "total_predictions": 0,
                    "total_predicted_waste_tpd": 0,
                    "latest_priority": prediction.get(
                        "collection_priority", "Unknown"
                    )
                }

            area_summary[area_name]["total_predictions"] += 1

            area_summary[area_name][
                "total_predicted_waste_tpd"
            ] += waste

        area_wise = []

        for area in area_summary.values():

            area["total_predicted_waste_tpd"] = round(
                area["total_predicted_waste_tpd"],
                2
            )

            area_wise.append(area)

        area_wise.sort(
            key=lambda item: item["total_predicted_waste_tpd"],
            reverse=True
        )

        # Latest 10 records for chart
        recent_predictions = []

        for prediction in records[:10]:

            if prediction.get("generated_at"):
                prediction["generated_at"] = (
                    prediction["generated_at"].isoformat()
                )

            recent_predictions.append(prediction)

        highest_area = area_wise[0] if area_wise else None

        return {
            "success": True,
            "total_predictions": total_predictions,
            "total_predicted_waste_tpd": total_waste,
            "average_predicted_waste_tpd": average_waste,
            "priority_summary": priority_summary,
            "area_wise_analytics": area_wise,
            "highest_waste_area": highest_area,
            "recent_predictions": recent_predictions
        }

    except Exception as error:

        print("Analytics Error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate prediction analytics"
        )