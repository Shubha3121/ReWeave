from functools import wraps
from flask import request, jsonify
import jwt
import datetime
from config import Config
from patterns.repository import UserRepository
from patterns.factory import UserFactory

user_repo = UserRepository()

def generate_token(user_dict: dict) -> str:
    """Generates signed JWT token containing user identity and role"""
    payload = {
        "userId": user_dict["userId"],
        "email": user_dict["email"],
        "name": user_dict.get("name", ""),
        "role": user_dict["role"],
        "organizationId": user_dict.get("organizationId"),
        "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=Config.JWT_EXPIRATION_HOURS),
        "iat": datetime.datetime.now(datetime.timezone.utc)
    }
    return jwt.encode(payload, Config.JWT_SECRET, algorithm="HS256")


def token_required(f):
    """Decorator ensuring valid JWT token on protected endpoints"""
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization")
        if not auth_header:
            return jsonify({"error": "Authorization header is missing", "code": "UNAUTHORIZED"}), 401
        
        parts = auth_header.split(" ")
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return jsonify({"error": "Invalid token format. Expected 'Bearer <token>'", "code": "INVALID_TOKEN_FORMAT"}), 401
        
        token = parts[1]
        try:
            payload = jwt.decode(token, Config.JWT_SECRET, algorithms=["HS256"])
            user_data = user_repo.find_by_user_id(payload["userId"])
            if not user_data:
                return jsonify({"error": "User account no longer exists", "code": "USER_NOT_FOUND"}), 401
            if not user_data.get("isActive", True):
                return jsonify({"error": "User account has been deactivated", "code": "ACCOUNT_DEACTIVATED"}), 403
            
            # Instantiate role-specific polymorphic User domain object
            request.current_user = UserFactory.create_user(
                role=user_data["role"],
                user_id=user_data["userId"],
                name=user_data.get("name", ""),
                email=user_data.get("email", ""),
                phone=user_data.get("phone", ""),
                password_hash=user_data.get("passwordHash"),
                created_at=user_data.get("createdAt"),
                organization_id=user_data.get("organizationId")
            )
            request.user_claims = payload
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Session token has expired. Please log in again.", "code": "TOKEN_EXPIRED"}), 401
        except jwt.InvalidTokenError as e:
            return jsonify({"error": f"Invalid authentication token: {str(e)}", "code": "TOKEN_INVALID"}), 401
        
        return f(*args, **kwargs)
    return decorated


def roles_required(*allowed_roles):
    """Role-based authorization decorator enforcing principle of least privilege"""
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            if not hasattr(request, "current_user"):
                return jsonify({"error": "Authentication required", "code": "UNAUTHORIZED"}), 401
            
            user_role = request.current_user.role
            if user_role not in allowed_roles:
                return jsonify({
                    "error": f"Access denied. Role '{user_role}' does not have sufficient permissions for this operation.",
                    "code": "FORBIDDEN",
                    "requiredRoles": list(allowed_roles)
                }), 403
            
            return f(*args, **kwargs)
        return wrapper
    return decorator
