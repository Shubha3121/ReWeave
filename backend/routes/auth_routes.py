from flask import Blueprint, request, jsonify
from patterns.repository import UserRepository
from patterns.factory import UserFactory
from utils.auth_middleware import token_required, roles_required, generate_token
from utils.validators import validate_registration
from database import DatabaseManager

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")
user_repo = UserRepository()

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    errors = validate_registration(data)
    if errors:
        return jsonify({"error": "Validation failed", "details": errors}), 400

    email = data["email"].strip().lower()
    if user_repo.find_by_email(email):
        return jsonify({"error": "An account with this email address already exists."}), 409

    role = data.get("role", "donor").lower().strip()
    if role not in ["donor", "collector"]:
        role = "donor"

    user_obj = UserFactory.create_user(
        role=role,
        name=data["name"].strip(),
        email=email,
        phone=data.get("phone", "").strip()
    )
    user_obj.set_password(data["password"])
    
    user_dict = user_obj.to_dict(include_sensitive=True)
    user_repo.insert(user_dict)

    safe_user = user_obj.to_dict()
    token = generate_token(safe_user)
    return jsonify({
        "message": "User registered successfully",
        "user": safe_user,
        "token": token
    }), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400

    user_record = user_repo.find_by_email(email)
    if not user_record:
        return jsonify({"error": "Invalid email or password."}), 401

    if not user_record.get("isActive", True):
        return jsonify({"error": "This account has been deactivated."}), 403

    user_obj = UserFactory.create_user(
        role=user_record.get("role", "donor"),
        user_id=user_record["userId"],
        name=user_record.get("name", ""),
        email=user_record.get("email", ""),
        phone=user_record.get("phone", ""),
        password_hash=user_record.get("passwordHash"),
        created_at=user_record.get("createdAt")
    )

    if not user_obj.check_password(password):
        return jsonify({"error": "Invalid email or password."}), 401

    safe_user = user_obj.to_dict()
    token = generate_token(safe_user)
    return jsonify({
        "message": "Login successful",
        "user": safe_user,
        "token": token
    }), 200


@auth_bp.route("/me", methods=["GET"])
@token_required
def get_current_user():
    return jsonify({"user": request.current_user.to_dict()}), 200


@auth_bp.route("/profile", methods=["PUT"])
@token_required
def update_profile():
    data = request.get_json() or {}
    name = data.get("name")
    phone = data.get("phone")

    try:
        request.current_user.update_profile(name=name, phone=phone)
        user_repo.update(
            {"userId": request.current_user.user_id},
            {"name": request.current_user.name, "phone": request.current_user.phone}
        )
        return jsonify({
            "message": "Profile updated successfully",
            "user": request.current_user.to_dict()
        }), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400


@auth_bp.route("/dashboard", methods=["GET"])
@token_required
def get_polymorphic_dashboard():
    """
    Polymorphic Dashboard Execution:
    Dispatches to Donor or Collector implementation.
    """
    db_mgr = DatabaseManager()
    dashboard_data = request.current_user.get_dashboard(db_mgr)
    return jsonify(dashboard_data), 200


@auth_bp.route("/users", methods=["GET"])
@token_required
@roles_required("collector", "admin")
def list_users():
    users = user_repo.find_all({}, sort_by="createdAt", ascending=False)
    for u in users:
        u.pop("passwordHash", None)
    return jsonify({"users": users}), 200
