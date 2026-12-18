from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException

from app.database.connection import db
from app.routes.auth import get_current_user
from app.knowledge_base.rag_service import generate_rag_response

router = APIRouter(
    prefix="/api/ai-reports",
    tags=["AI Waste Reports"]
)


def verify_admin(current_user):
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only admin can generate AI waste reports"
        )


@router.get("/generate")
def generate_waste_report(
    current_user: dict = Depends(get_current_user)
):
    verify_admin(current_user)

    try:
        # ---------------------------------
        # 1. COMPLAINT ANALYTICS
        # ---------------------------------

        complaints = list(db.complaints.find({}, {"_id": 0}))

        total_complaints = len(complaints)

        complaint_status = {
            "Pending": 0,
            "In Progress": 0,
            "Resolved": 0
        }

        category_summary = {}
        location_summary = {}

        for complaint in complaints:
            status = complaint.get("status", "Pending")

            if status in complaint_status:
                complaint_status[status] += 1

            category = complaint.get("category", "Other")
            location = complaint.get("location", "Unknown")

            category_summary[category] = (
                category_summary.get(category, 0) + 1
            )

            location_summary[location] = (
                location_summary.get(location, 0) + 1
            )

        # ---------------------------------
        # 2. AREA-WISE PREDICTION DATA
        # ---------------------------------

        areas = list(db.areas.find({}))

        predictions = list(
            db.predictions.find({}).sort(
                "generated_at", -1
            )
        )

        latest_by_area = {}

        for prediction in predictions:
            area_id = prediction.get("area_id")

            if area_id and area_id not in latest_by_area:
                latest_by_area[area_id] = prediction

        area_predictions = []

        for area in areas:
            area_id = area.get("area_id")
            prediction = latest_by_area.get(area_id)

            if prediction:
                area_predictions.append({
                    "area_name": area.get("name", "Unknown"),
                    "predicted_waste_tpd": prediction.get(
                        "predicted_waste_tpd", 0
                    ),
                    "collection_priority": prediction.get(
                        "collection_priority", "Unknown"
                    )
                })

        area_predictions.sort(
            key=lambda x: x["predicted_waste_tpd"],
            reverse=True
        )

        total_predicted_waste = round(
            sum(
                float(p["predicted_waste_tpd"])
                for p in area_predictions
            ),
            2
        )

        priority_summary = {
            "High": sum(
                1 for p in area_predictions
                if p["collection_priority"] == "High"
            ),
            "Medium": sum(
                1 for p in area_predictions
                if p["collection_priority"] == "Medium"
            ),
            "Low": sum(
                1 for p in area_predictions
                if p["collection_priority"] == "Low"
            )
        }

        # ---------------------------------
        # 3. PREPARE REPORT DATA
        # ---------------------------------

        report_data = {
            "generated_at": datetime.now(
                timezone.utc
            ).isoformat(),

            "complaints": {
                "total": total_complaints,
                "status_summary": complaint_status,
                "category_summary": category_summary,
                "location_summary": location_summary
            },

            "waste_predictions": {
                "areas_with_predictions": len(area_predictions),
                "total_predicted_waste_tpd": total_predicted_waste,
                "priority_summary": priority_summary,
                "area_wise_predictions": area_predictions
            }
        }

        # ---------------------------------
        # 4. GENERATE AI INSIGHTS
        # ---------------------------------

        prompt = f"""
You are an expert AI waste management analyst.

Generate a professional waste management report
using ONLY the following actual project data.

COMPLAINT DATA:
{report_data["complaints"]}

WASTE PREDICTION DATA:
{report_data["waste_predictions"]}

Include these sections:

1. Executive Summary
2. Complaint Analysis
3. Complaint Status Analysis
4. Area-wise Waste Analysis
5. High Priority Areas
6. Important Observations
7. Actionable Recommendations
8. Conclusion

Important rules:
- Do not invent statistics.
- Use only the supplied data.
- Clearly mention if data is unavailable.
- Distinguish predicted waste from actual collected waste.
- Give practical recommendations.
- Write in professional, simple English.
"""

        ai_report = generate_rag_response(
            question=prompt,
            language="English"
        )

        # ---------------------------------
        # 5. SAVE REPORT IN MONGODB
        # ---------------------------------

        report_record = {
            "report_type": "AI Waste Management Report",
            "report_data": report_data,
            "ai_report": ai_report,
            "generated_at": datetime.now(timezone.utc),
            "generated_by": str(current_user["_id"])
        }

        result = db.ai_reports.insert_one(report_record)

        return {
            "success": True,
            "message": "AI waste management report generated successfully",
            "report_id": str(result.inserted_id),
            "report_data": report_data,
            "ai_report": ai_report
        }

    except HTTPException:
        raise

    except Exception as error:
        print("AI Report Generation Error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to generate AI waste management report"
        )


@router.get("/history")
def get_ai_report_history(
    current_user: dict = Depends(get_current_user)
):
    verify_admin(current_user)

    try:
        reports = list(
            db.ai_reports.find(
                {},
                {
                    "_id": 0,
                    "report_type": 1,
                    "generated_at": 1,
                    "generated_by": 1
                }
            ).sort("generated_at", -1).limit(20)
        )

        for report in reports:
            if report.get("generated_at"):
                report["generated_at"] = (
                    report["generated_at"].isoformat()
                )

        return {
            "success": True,
            "total": len(reports),
            "reports": reports
        }

    except Exception as error:
        print("AI Report History Error:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch AI report history"
        )