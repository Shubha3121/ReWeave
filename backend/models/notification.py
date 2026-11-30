import uuid
import datetime

class Notification:
    """
    In-App Notification Domain Entity.
    Notifies users of status transitions, approvals, pickups, and verifications.
    """
    def __init__(self, notification_id=None, user_id="", title="", message="",
                 notif_type="info", link="", is_read=False, created_at=None):
        self._notification_id = notification_id or f"NOTIF-{str(uuid.uuid4())[:8].upper()}"
        self._user_id = user_id
        self._title = title
        self._message = message
        self._notif_type = notif_type  # info, success, warning, alert
        self._link = link
        self._is_read = is_read
        self._created_at = created_at or datetime.datetime.now(datetime.timezone.utc).isoformat()

    @property
    def notification_id(self):
        return self._notification_id

    @property
    def is_read(self):
        return self._is_read

    def mark_as_read(self):
        self._is_read = True

    def to_dict(self):
        return {
            "notificationId": self._notification_id,
            "userId": self._user_id,
            "title": self._title,
            "message": self._message,
            "type": self._notif_type,
            "link": self._link,
            "isRead": self._is_read,
            "createdAt": self._created_at
        }
