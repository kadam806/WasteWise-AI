from fastapi import WebSocket
from typing import Dict, List


class NotificationManager:

    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: str):
        await websocket.accept()

        if user_id not in self.active_connections:
            self.active_connections[user_id] = []

        self.active_connections[user_id].append(websocket)

        print(f"User {user_id} connected to notifications.")

    def disconnect(self, websocket: WebSocket, user_id: str):
        if user_id in self.active_connections:

            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)

            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

        print(f"User {user_id} disconnected.")

    async def send_personal_notification(
        self,
        user_id: str,
        notification: dict
    ):
        connections = self.active_connections.get(user_id, [])

        for connection in connections.copy():
            try:
                await connection.send_json(notification)
            except Exception:
                self.disconnect(connection, user_id)

    async def broadcast_notification(self, notification: dict):
        for user_id in list(self.active_connections.keys()):
            await self.send_personal_notification(
                user_id,
                notification
            )


notification_manager = NotificationManager()