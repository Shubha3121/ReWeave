from abc import ABC, abstractmethod
import datetime
import uuid
import logging

logger = logging.getLogger("ReWeave-Observer")

class Observer(ABC):
    """
    Observer Interface: Receives event notifications from subjects.
    """
    @abstractmethod
    def update(self, event_type: str, payload: dict, db_context):
        pass


class NotificationSubject:
    """
    Subject (Publisher): Manages observer subscriptions and broadcasts events.
    Demonstrates the Observer Pattern.
    """
    def __init__(self):
        self._observers = []

    def attach(self, observer: Observer):
        if observer not in self._observers:
            self._observers.append(observer)

    def detach(self, observer: Observer):
        self._observers.remove(observer)

    def notify(self, event_type: str, payload: dict, db_context):
        for observer in self._observers:
            try:
                observer.update(event_type, payload, db_context)
            except Exception as e:
                logger.error(f"Error notifying observer {observer}: {e}")


class InAppNotificationObserver(Observer):
    """
    Concrete Observer: Generates in-app notifications in MongoDB for users.
    """
    def update(self, event_type: str, payload: dict, db_context):
        notifs_col = db_context.get_collection("notifications")
        user_id = payload.get("targetUserId")
        if not user_id:
            return

        notif_doc = {
            "notificationId": f"NOTIF-{str(uuid.uuid4())[:8].upper()}",
            "userId": user_id,
            "title": payload.get("title", f"Update on {event_type}"),
            "message": payload.get("message", "A status change occurred in your textile batch or request."),
            "type": payload.get("notifType", "info"),
            "link": payload.get("link", ""),
            "isRead": False,
            "createdAt": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }
        notifs_col.insert_one(notif_doc)


class StatusHistoryObserver(Observer):
    """
    Concrete Observer: Appends immutable timestamped log entries to status_history collection.
    """
    def update(self, event_type: str, payload: dict, db_context):
        history_col = db_context.get_collection("status_history")
        entity_id = payload.get("entityId")
        if not entity_id:
            return

        entry = {
            "historyId": f"HIST-{str(uuid.uuid4())[:8].upper()}",
            "entityType": payload.get("entityType", "BATCH"),
            "entityId": entity_id,
            "eventType": event_type,
            "previousStatus": payload.get("previousStatus"),
            "newStatus": payload.get("newStatus"),
            "changedBy": payload.get("changedBy", "System"),
            "notes": payload.get("notes", ""),
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }
        history_col.insert_one(entry)


# Global event dispatcher singleton
event_dispatcher = NotificationSubject()
event_dispatcher.attach(InAppNotificationObserver())
event_dispatcher.attach(StatusHistoryObserver())
