from flask import Blueprint, request, jsonify
from patterns.repository import OrganizationRepository, UserRepository
from models.organization import Organization
from utils.auth_middleware import token_required, roles_required
from patterns.observer import event_dispatcher
from database import DatabaseManager

org_bp = Blueprint("organizations", __name__, url_prefix="/api/organizations")
org_repo = OrganizationRepository()
user_repo = UserRepository()

@org_bp.route("/register", methods=["POST"])
@token_required
def register_organization():
    data = request.get_json() or {}
    name = data.get("organizationName", "").strip()
    org_type = data.get("organizationType", "Donation centre")
    address = data.get("address", "").strip()

    if not name or len(name) < 2:
        return jsonify({"error": "Organization name is required."}), 400
    if not address or len(address) < 5:
        return jsonify({"error": "Valid address is required."}), 400

    contact = {
        "email": data.get("email", request.current_user.email),
        "phone": data.get("phone", request.current_user.phone),
        "contactPerson": data.get("contactPerson", request.current_user.name)
    }

    new_org = Organization(
        organization_name=name,
        organization_type=org_type,
        address=address,
        contact_details=contact,
        verification_status="Pending"
    )

    org_dict = new_org.to_dict()
    org_repo.insert(org_dict)

    # Link to current user if organization role
    user_repo.update(
        {"userId": request.current_user.user_id},
        {"organizationId": new_org.organization_id}
    )

    return jsonify({
        "message": "Organization registered successfully. Pending administrator verification.",
        "organization": org_dict
    }), 201


@org_bp.route("", methods=["GET"])
@token_required
def list_organizations():
    status = request.args.get("status")
    query = {}
    if status and status != "All":
        query["verificationStatus"] = status

    orgs = org_repo.find_all(query, sort_by="registeredAt", ascending=False)
    return jsonify({"organizations": orgs}), 200


@org_bp.route("/<org_id>", methods=["GET"])
@token_required
def get_organization_profile(org_id):
    org = org_repo.find_by_org_id(org_id)
    if not org:
        return jsonify({"error": "Organization not found"}), 404
    return jsonify({"organization": org}), 200


@org_bp.route("/<org_id>", methods=["PUT"])
@token_required
def update_organization(org_id):
    org_data = org_repo.find_by_org_id(org_id)
    if not org_data:
        return jsonify({"error": "Organization not found"}), 404

    # Authorization: Only the owning org user or admin can update
    if request.current_user.role == "organization" and getattr(request.current_user, "organization_id", None) != org_id:
        return jsonify({"error": "Unauthorized"}), 403

    data = request.get_json() or {}
    org_obj = Organization(**org_data)
    try:
        org_obj.update_details(
            organization_name=data.get("organizationName"),
            organization_type=data.get("organizationType"),
            address=data.get("address"),
            contact_details=data.get("contactDetails")
        )
        org_repo.update({"organizationId": org_id}, org_obj.to_dict())
        return jsonify({"message": "Organization updated successfully", "organization": org_obj.to_dict()}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400


@org_bp.route("/<org_id>/verify", methods=["PUT"])
@token_required
@roles_required("admin")
def verify_organization(org_id):
    """Administrator verifies or rejects an organization"""
    org_data = org_repo.find_by_org_id(org_id)
    if not org_data:
        return jsonify({"error": "Organization not found"}), 404

    data = request.get_json() or {}
    status = data.get("verificationStatus", "Verified")
    if status not in ["Pending", "Verified", "Rejected"]:
        return jsonify({"error": "Invalid status. Allowed: Pending, Verified, Rejected"}), 400

    org_obj = Organization(**org_data)
    org_obj.verify_organization(status)
    org_repo.update({"organizationId": org_id}, {"verificationStatus": status})

    # Observer event
    db_mgr = DatabaseManager()
    event_dispatcher.notify(
        event_type="ORG_VERIFIED",
        payload={
            "entityType": "ORGANIZATION",
            "entityId": org_id,
            "title": f"Organization Status: {status}",
            "message": f"Your organization {org_obj.organization_name} verification status is now: {status}.",
            "notifType": "success" if status == "Verified" else "warning",
            "changedBy": request.current_user.name
        },
        db_context=db_mgr
    )

    return jsonify({"message": f"Organization verification status set to '{status}'", "organization": org_obj.to_dict()}), 200
