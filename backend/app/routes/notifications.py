from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from app.services.notification_manager import notification_manager
from app.routes.auth import get_user_from_token, get_current_user
from app.database.connection import db

router = APIRouter(tags=["Real-Time Notifications"])

notifications_collection = db.notifications


# -----------------------------
# WEBSOCKET CONNECTION
# -----------------------------

@router.websocket("/ws/notifications")
async def websocket_notifications(websocket: WebSocket):

    token = websocket.query_params.get("token")

    if not token:
        await websocket.close(code=1008)
        return

    try:
        user = get_user_from_token(token)
        user_id = str(user["_id"])

    except Exception:
        await websocket.close(code=1008)
        return

    await notification_manager.connect(websocket, user_id)

    try:
        while True:
            await websocket.receive_text()

    except WebSocketDisconnect:
        notification_manager.disconnect(websocket, user_id)

    except Exception as error:
        print("WebSocket Error:", error)
        notification_manager.disconnect(websocket, user_id)


# -----------------------------
# GET MY NOTIFICATIONS
# -----------------------------

@router.get("/api/notifications/my")
def get_my_notifications(
    current_user: dict = Depends(get_current_user)
):

    user_id = str(current_user["_id"])

    notifications = list(
        notifications_collection.find(
            {"user_id": user_id},
            {"_id": 0}
        ).sort("created_at", -1).limit(50)
    )

    unread_count = notifications_collection.count_documents({
        "user_id": user_id,
        "is_read": False
    })

    for notification in notifications:
        if notification.get("created_at"):
            notification["created_at"] = (
                notification["created_at"].isoformat()
            )

    return {
        "success": True,
        "total": len(notifications),
        "unread_count": unread_count,
        "notifications": notifications
    }


# -----------------------------
# MARK SINGLE NOTIFICATION READ
# -----------------------------

@router.patch("/api/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user)
):

    result = notifications_collection.update_one(
        {
            "notification_id": notification_id,
            "user_id": str(current_user["_id"])
        },
        {
            "$set": {"is_read": True}
        }
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    return {
        "success": True,
        "message": "Notification marked as read"
    }


# -----------------------------
# MARK ALL NOTIFICATIONS READ
# -----------------------------

@router.patch("/api/notifications/read-all")
def mark_all_notifications_read(
    current_user: dict = Depends(get_current_user)
):

    result = notifications_collection.update_many(
        {
            "user_id": str(current_user["_id"]),
            "is_read": False
        },
        {
            "$set": {"is_read": True}
        }
    )

    return {
        "success": True,
        "modified_count": result.modified_count,
        "message": "All notifications marked as read"
    }