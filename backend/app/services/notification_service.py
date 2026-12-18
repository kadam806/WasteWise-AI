from datetime import datetime, timezone
from uuid import uuid4

from app.database.connection import db
from app.services.notification_manager import notification_manager


# MongoDB Collections
notifications_collection = db.notifications
users_collection = db.users


# ---------------------------------
# CREATE PERSONAL NOTIFICATION
# ---------------------------------

async def create_notification(
    user_id: str,
    title: str,
    message: str,
    notification_type: str = "general",
    metadata: dict = None
):

    notification = {
        "notification_id": f"NOTIF-{uuid4().hex[:10].upper()}",
        "user_id": user_id,
        "title": title,
        "message": message,
        "type": notification_type,
        "metadata": metadata or {},
        "is_read": False,
        "created_at": datetime.now(timezone.utc)
    }

    # Save notification in MongoDB
    notifications_collection.insert_one(notification.copy())

    response = {
        "notification_id": notification["notification_id"],
        "title": title,
        "message": message,
        "type": notification_type,
        "metadata": metadata or {},
        "is_read": False,
        "created_at": notification["created_at"].isoformat()
    }

    # Send live notification through WebSocket
    await notification_manager.send_personal_notification(
        user_id,
        response
    )

    print(
        f"Notification saved successfully for user: {user_id}"
    )

    return response


# ---------------------------------
# NOTIFY USERS BY ROLE
# ADMIN / STAFF / CITIZEN
# ---------------------------------

async def notify_role(
    role: str,
    title: str,
    message: str,
    notification_type: str = "general",
    metadata: dict = None
):

    print(f"Searching users with role: {role}")

    # Find all users having requested role
    users = list(
        users_collection.find(
            {"role": role},
            {"_id": 1}
        )
    )

    print(f"Found {len(users)} users with role: {role}")

    results = []

    for user in users:

        user_id = str(user["_id"])

        try:
            result = await create_notification(
                user_id=user_id,
                title=title,
                message=message,
                notification_type=notification_type,
                metadata=metadata
            )

            results.append(result)

        except Exception as error:
            print(
                f"Notification failed for user {user_id}: {error}"
            )

    print(
        f"Successfully sent {len(results)} notifications "
        f"for role: {role}"
    )

    return results