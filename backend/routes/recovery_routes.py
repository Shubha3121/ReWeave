from flask import Blueprint, request, jsonify
from patterns.repository import RecoveryRecordRepository, MaterialRequestRepository, TextileBatchRepository
from models.recovery_record import RecoveryRecord
from utils.auth_middleware import token_required, roles_required
from patterns.observer import event_dispatcher
from database import DatabaseManager

recovery_bp = Blueprint("recoveries", __name__, url_prefix="/api/recoveries")
recovery_repo = RecoveryRecordRepository()
request_repo = MaterialRequestRepository()
batch_repo = TextileBatchRepository()

@recovery_bp.route("", methods=["POST"])
@token_required
@roles_required("organization")
def record_recovery_activity():
    """
    Organization records completed recovery operation for allocated materials.
    Validates that processed quantity does not exceed allocated quantity.
    """
    org_id = getattr(request.current_user, "organization_id", None)
    if not org_id:
        return jsonify({"error": "User has no associated organization."}), 400

    data = request.get_json() or {}
    request_id = data.get("requestId")
    batch_id = data.get("batchId")
    recovery_type = data.get("recoveryType", "Donation")
    destination = data.get("finalDestination", "").strip()
    recovery_date = data.get("recoveryDate")
    remarks = data.get("additionalRemarks", "").strip()

    if recovery_type not in RecoveryRecord.VALID_RECOVERY_TYPES:
        return jsonify({
            "error": f"Invalid recovery type. Allowed: {', '.join(RecoveryRecord.VALID_RECOVERY_TYPES)}"
        }), 400

    if not destination or len(destination) < 3:
        return jsonify({"error": "Please provide the final destination or beneficiary (min 3 chars)."}), 400

    try:
        processed_qty = float(data.get("processedQuantityKg", 0))
        if processed_qty <= 0:
            return jsonify({"error": "Processed quantity must be greater than zero kg."}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid processed quantity."}), 400

    # Validate against material request allocation
    req_doc = request_repo.find_by_request_id(request_id) if request_id else None
    if req_doc:
        allocated_kg = float(req_doc.get("allocatedQuantityKg", 0.0))
        # Sum previous recoveries for this request
        existing_recs = recovery_repo.find_all({"requestId": request_id})
        prev_processed = sum(float(r.get("processedQuantityKg", 0.0)) for r in existing_recs)
        if round(prev_processed + processed_qty, 4) > round(allocated_kg, 4):
            return jsonify({
                "error": f"Total processed quantity ({prev_processed + processed_qty} kg) would exceed allocated quantity ({allocated_kg} kg)."
            }), 400
        batch_id = batch_id or req_doc.get("batchId")

    batch = batch_repo.find_by_batch_id(batch_id)
    if not batch:
        return jsonify({"error": "Associated textile batch not found"}), 404

    new_record = RecoveryRecord(
        batch_id=batch_id,
        organization_id=org_id,
        request_id=request_id,
        recovery_type=recovery_type,
        processed_quantity_kg=processed_qty,
        recovery_date=recovery_date,
        final_destination=destination,
        additional_remarks=remarks,
        verification_status="Pending"
    )

    rec_dict = new_record.to_dict()
    recovery_repo.insert(rec_dict)

    # Observer event
    db_mgr = DatabaseManager()
    event_dispatcher.notify(
        event_type="RECOVERY_RECORDED",
        payload={
            "entityType": "RECOVERY",
            "entityId": new_record.recovery_id,
            "title": "Recovery Activity Logged",
            "message": f"Processed {processed_qty} kg via {recovery_type}. Pending administrator verification.",
            "notifType": "info",
            "changedBy": request.current_user.name
        },
        db_context=db_mgr
    )

    return jsonify({
        "message": "Recovery activity recorded successfully. Awaiting admin verification.",
        "recoveryRecord": rec_dict
    }), 201


@recovery_bp.route("/my-history", methods=["GET"])
@token_required
@roles_required("organization")
def my_recovery_history():
    org_id = getattr(request.current_user, "organization_id", None)
    if not org_id:
        return jsonify({"recoveries": []}), 200
    records = recovery_repo.find_by_org(org_id)
    return jsonify({"recoveries": records}), 200


@recovery_bp.route("", methods=["GET"])
@token_required
@roles_required("admin")
def list_all_recoveries():
    status = request.args.get("status")
    query = {}
    if status and status != "All":
        query["verificationStatus"] = status
    records = recovery_repo.find_all(query, sort_by="createdAt", ascending=False)
    return jsonify({"recoveries": records}), 200


@recovery_bp.route("/<recovery_id>/verify", methods=["PUT"])
@token_required
@roles_required("admin")
def verify_recovery_record(recovery_id):
    """
    Administrator verifies recorded recovery.
    When verified, atomically updates batch recovered quantity and status.
    """
    rec_data = recovery_repo.find_by_recovery_id(recovery_id)
    if not rec_data:
        return jsonify({"error": "Recovery record not found"}), 404

    if rec_data.get("verificationStatus") == "Verified":
        return jsonify({"error": "This recovery record has already been verified."}), 400

    data = request.get_json() or {}
    action = data.get("action", "verify")  # "verify" or "reject"
    notes = data.get("notes", "").strip()

    rec_obj = RecoveryRecord(**rec_data)

    if action == "reject":
        rec_obj.reject_record(admin_id=request.current_user.user_id, reason=notes)
        recovery_repo.update({"recoveryId": recovery_id}, rec_obj.to_dict())
        return jsonify({"message": "Recovery record rejected", "recovery": rec_obj.to_dict()}), 200

    # Verify action
    rec_obj.verify_record(admin_id=request.current_user.user_id, notes=notes)
    recovery_repo.update({"recoveryId": recovery_id}, rec_obj.to_dict())

    # Atomically apply to batch
    batch_repo.atomic_record_recovery(
        batch_id=rec_obj.batch_id,
        processed_qty=rec_obj.processed_quantity_kg,
        destination=rec_obj._final_destination,
        recovery_type=rec_obj.recovery_type
    )

    # If associated with request, check if request is now completed
    if rec_obj.request_id:
        req_doc = request_repo.find_by_request_id(rec_obj.request_id)
        if req_doc:
            alloc_kg = float(req_doc.get("allocatedQuantityKg", 0.0))
            all_verified = recovery_repo.find_all({"requestId": rec_obj.request_id, "verificationStatus": "Verified"})
            total_verified = sum(float(r.get("processedQuantityKg", 0.0)) for r in all_verified)
            if total_verified >= alloc_kg - 0.001:
                request_repo.update({"requestId": rec_obj.request_id}, {"requestStatus": "Completed"})

    # Observer event
    db_mgr = DatabaseManager()
    batch = batch_repo.find_by_batch_id(rec_obj.batch_id)
    if batch and batch.get("donorId"):
        event_dispatcher.notify(
            event_type="DONATION_RECOVERED",
            payload={
                "entityType": "BATCH",
                "entityId": rec_obj.batch_id,
                "targetUserId": batch.get("donorId"),
                "title": "Textile Waste Recovered!",
                "message": f"Your donated textile batch {rec_obj.batch_id} has been successfully recovered via {rec_obj.recovery_type} to: {rec_obj._final_destination}!",
                "notifType": "success",
                "changedBy": request.current_user.name
            },
            db_context=db_mgr
        )

    return jsonify({"message": "Recovery record verified successfully", "recovery": rec_obj.to_dict()}), 200
