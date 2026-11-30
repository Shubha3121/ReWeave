from flask import Blueprint, request, jsonify
from patterns.repository import NotificationRepository
from utils.auth_middleware import token_required

notif_bp = Blueprint("notifications", __name__, url_prefix="/api/notifications")
notif_repo = NotificationRepository()

@notif_bp.route("", methods=["GET"])
@token_required
def get_notifications():
    unread_only = request.args.get("unread") == "true"
    notifications = notif_repo.find_user_notifications(request.current_user.user_id, unread_only=unread_only)
    unread_count = notif_repo.count({"userId": request.current_user.user_id, "isRead": False})
    return jsonify({
        "notifications": notifications,
        "unreadCount": unread_count
    }), 200


@notif_bp.route("/<notif_id>/read", methods=["PUT"])
@token_required
def mark_notification_read(notif_id):
    notif_repo.update({"notificationId": notif_id, "userId": request.current_user.user_id}, {"isRead": True})
    return jsonify({"message": "Notification marked as read"}), 200


@notif_bp.route("/read-all", methods=["PUT"])
@token_required
def mark_all_notifications_read():
    notif_repo.collection.update_many({"userId": request.current_user.user_id}, {"$set": {"isRead": True}})
    return jsonify({"message": "All notifications marked as read"}), 200
