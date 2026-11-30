import os
import uuid
import datetime
from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
from patterns.repository import TextileBatchRepository, StatusHistoryRepository, RecoveryRecordRepository, MaterialRequestRepository
from patterns.strategy import ClassificationContext, ConditionBasedClassificationStrategy, MaterialSpecificClassificationStrategy
from patterns.observer import event_dispatcher
from models.textile_batch import TextileBatch
from models.recovery_record import RecoveryRecord
from utils.auth_middleware import token_required, roles_required
from utils.validators import validate_batch_data
from database import DatabaseManager
from config import Config

batch_bp = Blueprint("batches", __name__, url_prefix="/api/batches")
batch_repo = TextileBatchRepository()
history_repo = StatusHistoryRepository()
recovery_repo = RecoveryRecordRepository()
request_repo = MaterialRequestRepository()

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_EXTENSIONS

@batch_bp.route("/register", methods=["POST"])
@token_required
def register_batch():
    """Allows donors and collectors to register new textile waste batches"""
    data = request.get_json() or {}
    errors = validate_batch_data(data)
    if errors:
        return jsonify({"error": "Validation failed", "details": errors}), 400

    new_batch = TextileBatch(
        donor_id=request.current_user.user_id,
        donor_name=request.current_user.name,
        donor_email=request.current_user.email,
        textile_type=data["textileType"],
        quantity_kg=float(data["quantityKg"]),
        condition=data["condition"],
        source=data["source"],
        collection_address=data["collectionAddress"].strip(),
        collection_date=data["collectionDate"],
        description=data.get("description", "").strip(),
        imageUrl=data.get("imageUrl"),
        status="Available"
    )

    batch_dict = new_batch.to_dict()
    batch_repo.insert(batch_dict)

    # Observer notification & audit log
    db_mgr = DatabaseManager()
    event_dispatcher.notify(
        event_type="BATCH_REGISTERED",
        payload={
            "entityType": "BATCH",
            "entityId": new_batch.batch_id,
            "targetUserId": request.current_user.user_id,
            "title": "Textile Batch Available for Pickup",
            "message": f"Your batch {new_batch.batch_id} ({new_batch.quantity_kg} kg of {new_batch.textile_type}) is registered and available for pickup.",
            "notifType": "success",
            "previousStatus": None,
            "newStatus": "Available",
            "changedBy": request.current_user.name,
            "notes": "Registered and available for collection."
        },
        db_context=db_mgr
    )

    return jsonify({
        "message": "Textile batch registered successfully",
        "batch": batch_dict
    }), 201


@batch_bp.route("/my-donations", methods=["GET"])
@token_required
def my_donations():
    batches = batch_repo.find_by_donor(request.current_user.user_id)
    return jsonify({"batches": batches}), 200


@batch_bp.route("", methods=["GET"])
@token_required
def list_all_batches():
    """Collectors can view all batches across all statuses"""
    status = request.args.get("status")
    textile_type = request.args.get("textileType")
    query = {}
    if status and status != "All":
        query["status"] = status
    if textile_type and textile_type != "All":
        query["textileType"] = textile_type

    # If role is donor, only show own batches unless collector
    if request.current_user.role == "donor":
        query["donorId"] = request.current_user.user_id

    batches = batch_repo.find_all(query, sort_by="createdAt", ascending=False)
    return jsonify({"batches": batches}), 200


@batch_bp.route("/inventory", methods=["GET"])
@token_required
def browse_inventory():
    """View classified materials available for circular recovery routing"""
    textile_type = request.args.get("textileType")
    condition = request.args.get("condition")
    min_qty = request.args.get("minQuantity")

    inventory = batch_repo.find_available_inventory(
        textile_type=textile_type,
        condition=condition,
        min_qty=min_qty
    )
    return jsonify({"inventory": inventory}), 200


@batch_bp.route("/<batch_id>", methods=["GET"])
@token_required
def get_batch_details(batch_id):
    batch = batch_repo.find_by_batch_id(batch_id)
    if not batch:
        return jsonify({"error": "Textile batch not found"}), 404

    if request.current_user.role == "donor" and batch.get("donorId") != request.current_user.user_id:
        return jsonify({"error": "Unauthorized access to batch details"}), 403

    timeline = history_repo.get_timeline_for_entity(batch_id)
    recoveries = recovery_repo.find_by_batch(batch_id)

    return jsonify({
        "batch": batch,
        "timeline": timeline,
        "recoveryRecords": recoveries
    }), 200


@batch_bp.route("/<batch_id>", methods=["PUT"])
@token_required
def update_batch(batch_id):
    batch_data = batch_repo.find_by_batch_id(batch_id)
    if not batch_data:
        return jsonify({"error": "Batch not found"}), 404

    if request.current_user.role == "donor" and batch_data.get("donorId") != request.current_user.user_id:
        return jsonify({"error": "Forbidden"}), 403

    batch_obj = TextileBatch(**batch_data)
    data = request.get_json() or {}

    try:
        batch_obj.update_details(
            textile_type=data.get("textileType"),
            quantity_kg=data.get("quantityKg"),
            condition=data.get("condition"),
            source=data.get("source"),
            collection_address=data.get("collectionAddress"),
            collection_date=data.get("collectionDate"),
            description=data.get("description"),
            image_url=data.get("imageUrl")
        )
        batch_repo.update({"batchId": batch_id}, batch_obj.to_dict())
        return jsonify({"message": "Batch updated successfully", "batch": batch_obj.to_dict()}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400


@batch_bp.route("/<batch_id>", methods=["DELETE"])
@token_required
def cancel_batch(batch_id):
    batch_data = batch_repo.find_by_batch_id(batch_id)
    if not batch_data:
        return jsonify({"error": "Batch not found"}), 404

    if request.current_user.role == "donor" and batch_data.get("donorId") != request.current_user.user_id:
        return jsonify({"error": "Forbidden"}), 403

    if batch_data.get("status") not in ["Available", "Registered", "Collection Pending", "Booked"]:
        return jsonify({"error": f"Cannot cancel batch in status: {batch_data.get('status')}"}), 400

    batch_repo.delete({"batchId": batch_id})
    return jsonify({"message": "Batch registration cancelled successfully"}), 200


@batch_bp.route("/<batch_id>/book", methods=["PUT"])
@token_required
@roles_required("collector", "collection_staff", "admin")
def book_batch_pickup(batch_id):
    """Collector schedules/books the pickup for collection (status -> Booked)"""
    batch_data = batch_repo.find_by_batch_id(batch_id)
    if not batch_data:
        return jsonify({"error": "Batch not found"}), 404

    data = request.get_json() or {}
    pickup_date = data.get("collectionDate") or batch_data.get("collectionDate")
    notes = data.get("notes", "").strip()

    batch_obj = TextileBatch(**batch_data)
    prev_status = batch_obj.status
    batch_obj.book_pickup(staff_id=request.current_user.user_id, collection_date=pickup_date, notes=notes)

    batch_repo.update({"batchId": batch_id}, batch_obj.to_dict())

    # Observer event
    db_mgr = DatabaseManager()
    event_dispatcher.notify(
        event_type="BATCH_BOOKED",
        payload={
            "entityType": "BATCH",
            "entityId": batch_id,
            "targetUserId": batch_data.get("donorId"),
            "title": "Pickup Scheduled",
            "message": f"Collector {request.current_user.name} has booked pickup for batch {batch_id} on {pickup_date}.",
            "notifType": "info",
            "previousStatus": prev_status,
            "newStatus": "Booked",
            "changedBy": request.current_user.name,
            "notes": notes or f"Pickup booked for {pickup_date}."
        },
        db_context=db_mgr
    )

    return jsonify({"message": "Batch booked for pickup", "batch": batch_obj.to_dict()}), 200


@batch_bp.route("/<batch_id>/collect", methods=["PUT"])
@token_required
@roles_required("collector", "collection_staff", "admin")
def mark_batch_collected(batch_id):
    """Collector verifies physical weight and records pickup; marks as Recovered immediately."""
    batch_data = batch_repo.find_by_batch_id(batch_id)
    if not batch_data:
        return jsonify({"error": "Batch not found"}), 404

    data = request.get_json() or {}
    try:
        actual_kg = float(data.get("collectedQuantityKg", batch_data.get("quantityKg", 0.0)))
        if actual_kg <= 0:
            return jsonify({"error": "Collected quantity must be greater than 0 kg."}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid collected quantity."}), 400

    notes = data.get("notes", "").strip()
    recovery_method = data.get("recoveryMethod") or data.get("method") or batch_data.get("recommendedRecovery") or "Donation"
    destination = data.get("destination") or data.get("finalDestination") or "Community Reuse & Distribution Hub"

    batch_obj = TextileBatch(**batch_data)
    prev_status = batch_obj.status
    batch_obj.mark_collected(
        actual_kg=actual_kg,
        staff_id=request.current_user.user_id,
        notes=notes,
        method=recovery_method,
        destination=destination
    )

    batch_repo.update({"batchId": batch_id}, batch_obj.to_dict())

    # Create matching verified recovery record so statistics and audit trail are complete
    rec_record = RecoveryRecord(
        recovery_id=f"REC-{str(uuid.uuid4())[:8].upper()}",
        batch_id=batch_id,
        organization_id=request.current_user.user_id,
        recovery_type=recovery_method,
        processed_quantity_kg=actual_kg,
        recovery_date=datetime.date.today().isoformat(),
        final_destination=destination,
        additional_remarks=notes or f"Collected & directly registered as recovered by {request.current_user.name}.",
        verification_status="Verified",
        verified_by=request.current_user.user_id,
        verified_at=datetime.datetime.now(datetime.timezone.utc).isoformat()
    )
    recovery_repo.insert(rec_record.to_dict())

    # Observer event
    db_mgr = DatabaseManager()
    event_dispatcher.notify(
        event_type="BATCH_RECOVERED",
        payload={
            "entityType": "BATCH",
            "entityId": batch_id,
            "targetUserId": batch_data.get("donorId"),
            "title": "Textile Batch Collected & Recovered",
            "message": f"Your batch {batch_id} has been physically collected and registered as Recovered! Verified weight: {actual_kg} kg.",
            "notifType": "success",
            "previousStatus": prev_status,
            "newStatus": "Recovered",
            "changedBy": request.current_user.name,
            "notes": notes or f"Verified {actual_kg} kg collected and directly recovered from landfill."
        },
        db_context=db_mgr
    )

    return jsonify({"message": "Batch collected and registered as Recovered", "batch": batch_obj.to_dict()}), 200


@batch_bp.route("/<batch_id>/recommend", methods=["POST"])
@token_required
@roles_required("collector", "collection_staff", "admin")
def get_classification_recommendation(batch_id):
    """Strategy Pattern: Computes rule-based recovery recommendation and rationale"""
    batch_data = batch_repo.find_by_batch_id(batch_id)
    if not batch_data:
        return jsonify({"error": "Batch not found"}), 404

    data = request.get_json() or {}
    textile_type = data.get("textileType", batch_data.get("textileType"))
    condition = data.get("condition", batch_data.get("condition"))
    quantity_kg = float(data.get("quantityKg", batch_data.get("collectedQuantityKg", batch_data.get("quantityKg", 1.0))))

    if textile_type in ["Denim", "Silk"]:
        context = ClassificationContext(MaterialSpecificClassificationStrategy())
    else:
        context = ClassificationContext(ConditionBasedClassificationStrategy())

    recommendation = context.execute_classification(
        textile_type=textile_type,
        condition=condition,
        quantity_kg=quantity_kg
    )
    return jsonify({"recommendation": recommendation}), 200


@batch_bp.route("/<batch_id>/classify", methods=["PUT"])
@token_required
@roles_required("collector", "collection_staff", "admin")
def classify_batch(batch_id):
    """Collector applies classification and marks batch as Available"""
    batch_data = batch_repo.find_by_batch_id(batch_id)
    if not batch_data:
        return jsonify({"error": "Batch not found"}), 404

    data = request.get_json() or {}
    recommended_method = data.get("recommendedRecovery")
    reason = data.get("classificationReason", "")
    notes = data.get("notes", "")

    if not recommended_method:
        return jsonify({"error": "Recovery pathway is required."}), 400

    batch_obj = TextileBatch(**batch_data)
    prev_status = batch_obj.status
    batch_obj.classify_material(
        recommended_method=recommended_method,
        reason=reason,
        staff_id=request.current_user.user_id,
        override_notes=notes
    )

    batch_repo.update({"batchId": batch_id}, batch_obj.to_dict())

    # Observer event
    db_mgr = DatabaseManager()
    event_dispatcher.notify(
        event_type="BATCH_CLASSIFIED",
        payload={
            "entityType": "BATCH",
            "entityId": batch_id,
            "targetUserId": batch_data.get("donorId"),
            "title": "Textile Material Classified",
            "message": f"Your batch {batch_id} has been classified for '{recommended_method}'. Available for circular recovery.",
            "notifType": "success",
            "previousStatus": prev_status,
            "newStatus": "Available",
            "changedBy": request.current_user.name,
            "notes": f"Method: {recommended_method}. {reason}"
        },
        db_context=db_mgr
    )

    return jsonify({"message": "Batch classified and published to inventory", "batch": batch_obj.to_dict()}), 200


@batch_bp.route("/<batch_id>/recover", methods=["POST"])
@token_required
@roles_required("collector", "collection_staff", "admin")
def direct_record_recovery(batch_id):
    """
    Streamlined recovery endpoint:
    Collector directly logs the circular recovery of material (kg, method, final destination).
    Atomically updates batch recovered quantity and status.
    """
    batch_data = batch_repo.find_by_batch_id(batch_id)
    if not batch_data:
        return jsonify({"error": "Batch not found"}), 404

    data = request.get_json() or {}
    try:
        processed_qty = float(data.get("processedQuantityKg", 0.0))
        if processed_qty <= 0:
            return jsonify({"error": "Processed quantity must be greater than zero kg."}), 400
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid processed quantity."}), 400

    collected_qty = float(batch_data.get("collectedQuantityKg", batch_data.get("quantityKg", 0.0)))
    current_recovered = float(batch_data.get("recoveredQuantityKg", 0.0))
    if round(current_recovered + processed_qty, 4) > round(collected_qty, 4):
        return jsonify({
            "error": f"Total processed ({current_recovered + processed_qty} kg) cannot exceed collected batch quantity ({collected_qty} kg)."
        }), 400

    recovery_type = data.get("recoveryType", batch_data.get("recommendedRecovery", "Donation"))
    destination = data.get("finalDestination", "").strip()
    recovery_date = data.get("recoveryDate") or datetime.date.today().isoformat()
    remarks = data.get("additionalRemarks", "").strip()

    if not destination or len(destination) < 3:
        return jsonify({"error": "Please provide the final destination or beneficiary (min 3 chars)."}), 400

    new_rec = RecoveryRecord(
        batch_id=batch_id,
        organization_id=request.current_user.user_id,
        recovery_type=recovery_type,
        processed_quantity_kg=processed_qty,
        recovery_date=recovery_date,
        final_destination=destination,
        additional_remarks=remarks,
        verification_status="Verified",
        verified_by=request.current_user.user_id,
        verified_at=datetime.datetime.now(datetime.timezone.utc).isoformat()
    )

    rec_dict = new_rec.to_dict()
    recovery_repo.insert(rec_dict)

    # Atomically update batch
    batch_repo.atomic_record_recovery(
        batch_id=batch_id,
        processed_qty=processed_qty,
        destination=destination,
        recovery_type=recovery_type
    )

    # Observer notification to donor
    db_mgr = DatabaseManager()
    if batch_data.get("donorId"):
        event_dispatcher.notify(
            event_type="DONATION_RECOVERED",
            payload={
                "entityType": "BATCH",
                "entityId": batch_id,
                "targetUserId": batch_data.get("donorId"),
                "title": "Textile Waste Recovered!",
                "message": f"Your donated textile batch {batch_id} has been recovered via {recovery_type} to: {destination}!",
                "notifType": "success",
                "changedBy": request.current_user.name
            },
            db_context=db_mgr
        )

    updated_batch = batch_repo.find_by_batch_id(batch_id)
    return jsonify({
        "message": "Recovery successfully recorded and verified!",
        "recoveryRecord": rec_dict,
        "batch": updated_batch
    }), 201


@batch_bp.route("/upload-image", methods=["POST"])
@token_required
def upload_image():
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided"}), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    if file and allowed_file(file.filename):
        ext = file.filename.rsplit('.', 1)[1].lower()
        filename = f"img_{uuid.uuid4().hex[:12]}.{ext}"
        os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
        file_path = os.path.join(Config.UPLOAD_FOLDER, filename)
        file.save(file_path)
        return jsonify({
            "message": "Image uploaded successfully",
            "imageUrl": f"/uploads/{filename}"
        }), 201

    return jsonify({"error": "File type not permitted. Allowed: png, jpg, jpeg, webp, gif"}), 400
