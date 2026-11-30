from flask import Blueprint, request, jsonify
from patterns.repository import MaterialRequestRepository, TextileBatchRepository, OrganizationRepository
from models.material_request import MaterialRequest
from utils.auth_middleware import token_required, roles_required
from patterns.observer import event_dispatcher
from database import DatabaseManager

request_bp = Blueprint("requests", __name__, url_prefix="/api/requests")
request_repo = MaterialRequestRepository()
batch_repo = TextileBatchRepository()
org_repo = OrganizationRepository()

@request_bp.route("", methods=["POST"])
@token_required
@roles_required("organization")
def create_material_request():
    """
    Recovery Organization requests full or partial batch quantity.
    """
    org_id = getattr(request.current_user, "organization_id", None)
    if not org_id:
        return jsonify({"error": "User is not linked to any registered organization."}), 400

    org = org_repo.find_by_org_id(org_id)
    if not org or org.get("verificationStatus") != "Verified":
        return jsonify({"error": "Your organization must be verified by an administrator before requesting materials."}), 403

    data = request.get_json() or {}
    batch_id = data.get("batchId")
    try:
        req_qty = float(data.get("requestedQuantityKg", 0))
        if req_qty <= 0:
            return jsonify({"error": "Requested quantity must be positive."}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid quantity format."}), 400

    batch = batch_repo.find_by_batch_id(batch_id)
    if not batch:
        return jsonify({"error": "Textile batch not found"}), 404

    available_qty = float(batch.get("availableQuantityKg", 0.0))
    if req_qty > available_qty:
        return jsonify({
            "error": f"Requested quantity ({req_qty} kg) exceeds currently available inventory ({available_qty} kg)."
        }), 400

    purpose = data.get("intendedPurpose", "").strip()
    if not purpose or len(purpose) < 5:
        return jsonify({"error": "Please describe the intended recovery purpose (min 5 characters)."}), 400

    new_request = MaterialRequest(
        organization_id=org_id,
        organization_name=org.get("organizationName", request.current_user.name),
        batch_id=batch_id,
        textile_type=batch.get("textileType"),
        requested_quantity_kg=req_qty,
        intended_purpose=purpose,
        request_status="Pending"
    )

    req_dict = new_request.to_dict()
    request_repo.insert(req_dict)

    # Observer event
    db_mgr = DatabaseManager()
    event_dispatcher.notify(
        event_type="REQUEST_SUBMITTED",
        payload={
            "entityType": "REQUEST",
            "entityId": new_request.request_id,
            "targetUserId": request.current_user.user_id,
            "title": "Material Request Submitted",
            "message": f"Request {new_request.request_id} for {req_qty} kg of {batch.get('textileType')} submitted for review.",
            "notifType": "info",
            "changedBy": request.current_user.name
        },
        db_context=db_mgr
    )

    return jsonify({"message": "Material request submitted successfully", "request": req_dict}), 201


@request_bp.route("/my-requests", methods=["GET"])
@token_required
@roles_required("organization")
def my_requests():
    org_id = getattr(request.current_user, "organization_id", None)
    if not org_id:
        return jsonify({"requests": []}), 200
    requests = request_repo.find_by_org(org_id)
    return jsonify({"requests": requests}), 200


@request_bp.route("/allocated", methods=["GET"])
@token_required
@roles_required("organization")
def allocated_materials():
    """Returns approved and allocated batches ready for processing"""
    org_id = getattr(request.current_user, "organization_id", None)
    if not org_id:
        return jsonify({"allocated": []}), 200

    requests = request_repo.find_all(
        {"organizationId": org_id, "requestStatus": {"$in": ["Approved", "Allocated"]}},
        sort_by="requestDate",
        ascending=False
    )
    return jsonify({"allocated": requests}), 200


@request_bp.route("", methods=["GET"])
@token_required
@roles_required("admin")
def list_all_requests():
    status = request.args.get("status")
    query = {}
    if status and status != "All":
        query["requestStatus"] = status
    requests = request_repo.find_all(query, sort_by="requestDate", ascending=False)
    return jsonify({"requests": requests}), 200


@request_bp.route("/<request_id>/approve", methods=["PUT"])
@token_required
@roles_required("admin")
def approve_request(request_id):
    """
    Administrator approves material request and atomically reserves inventory quantity.
    Prevents conflicting allocations and negative inventory.
    """
    req_data = request_repo.find_by_request_id(request_id)
    if not req_data:
        return jsonify({"error": "Request not found"}), 404

    if req_data.get("requestStatus") != "Pending":
        return jsonify({"error": f"Request cannot be approved from '{req_data.get('requestStatus')}' status."}), 400

    data = request.get_json() or {}
    batch_id = req_data["batchId"]
    requested_qty = float(req_data["requestedQuantityKg"])
    allocated_qty = float(data.get("allocatedQuantityKg", requested_qty))
    notes = data.get("adminNotes", "").strip()

    if allocated_qty <= 0 or allocated_qty > requested_qty:
        return jsonify({"error": "Allocated quantity must be positive and cannot exceed requested quantity."}), 400

    # Atomic allocation in inventory
    success = batch_repo.atomic_allocate_quantity(batch_id, allocated_qty)
    if not success:
        return jsonify({
            "error": "Allocation failed. Insufficient available quantity in batch inventory."
        }), 409

    # Update request object
    req_obj = MaterialRequest(**req_data)
    req_obj.approve_request(allocated_qty_kg=allocated_qty, admin_id=request.current_user.user_id, notes=notes)
    request_repo.update({"requestId": request_id}, req_obj.to_dict())

    # Observer event
    db_mgr = DatabaseManager()
    event_dispatcher.notify(
        event_type="REQUEST_APPROVED",
        payload={
            "entityType": "REQUEST",
            "entityId": request_id,
            "title": "Material Request Approved",
            "message": f"Your request {request_id} for {allocated_qty} kg has been approved and allocated.",
            "notifType": "success",
            "changedBy": request.current_user.name,
            "notes": notes
        },
        db_context=db_mgr
    )

    return jsonify({
        "message": "Material request approved and inventory allocated successfully",
        "request": req_obj.to_dict()
    }), 200


@request_bp.route("/<request_id>/reject", methods=["PUT"])
@token_required
@roles_required("admin")
def reject_request(request_id):
    req_data = request_repo.find_by_request_id(request_id)
    if not req_data:
        return jsonify({"error": "Request not found"}), 404

    data = request.get_json() or {}
    reason = data.get("reason", "Request declined by administrator.").strip()

    req_obj = MaterialRequest(**req_data)
    try:
        req_obj.reject_request(admin_id=request.current_user.user_id, reason=reason)
        request_repo.update({"requestId": request_id}, req_obj.to_dict())

        db_mgr = DatabaseManager()
        event_dispatcher.notify(
            event_type="REQUEST_REJECTED",
            payload={
                "entityType": "REQUEST",
                "entityId": request_id,
                "title": "Material Request Declined",
                "message": f"Your request {request_id} was declined: {reason}",
                "notifType": "warning",
                "changedBy": request.current_user.name
            },
            db_context=db_mgr
        )
        return jsonify({"message": "Request rejected", "request": req_obj.to_dict()}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400


@request_bp.route("/<request_id>/cancel", methods=["PUT"])
@token_required
@roles_required("organization")
def cancel_request(request_id):
    req_data = request_repo.find_by_request_id(request_id)
    if not req_data:
        return jsonify({"error": "Request not found"}), 404

    if req_data.get("organizationId") != getattr(request.current_user, "organization_id", None):
        return jsonify({"error": "Forbidden"}), 403

    req_obj = MaterialRequest(**req_data)
    try:
        req_obj.cancel_request(user_id=request.current_user.user_id)
        request_repo.update({"requestId": request_id}, req_obj.to_dict())
        return jsonify({"message": "Request cancelled", "request": req_obj.to_dict()}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
