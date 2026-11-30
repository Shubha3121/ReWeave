import uuid
import datetime

class MaterialRequest:
    VALID_STATUSES = ["Pending", "Approved", "Rejected", "Cancelled", "Allocated", "Completed"]

    def __init__(self, request_id=None, organization_id=None, organization_name="",
                 batch_id=None, textile_type="", requested_quantity_kg=0.0,
                 allocated_quantity_kg=0.0, request_date=None, request_status="Pending",
                 intended_purpose="", admin_notes="", reviewed_by=None, reviewed_at=None, **kwargs):
        
        rid = request_id or kwargs.get("requestId")
        self._request_id = rid or f"REQ-{datetime.datetime.now().strftime('%Y%m')}-{str(uuid.uuid4())[:6].upper()}"
        
        self._organization_id = organization_id or kwargs.get("organizationId")
        self._organization_name = organization_name or kwargs.get("organizationName", "")
        self._batch_id = batch_id or kwargs.get("batchId")
        self._textile_type = textile_type or kwargs.get("textileType", "")
        
        rq_qty = requested_quantity_kg if requested_quantity_kg != 0.0 else kwargs.get("requestedQuantityKg", 0.0)
        self._requested_quantity_kg = float(rq_qty)
        
        al_qty = allocated_quantity_kg if allocated_quantity_kg != 0.0 else kwargs.get("allocatedQuantityKg", 0.0)
        self._allocated_quantity_kg = float(al_qty or 0.0)
        
        self._request_date = request_date or kwargs.get("requestDate") or datetime.datetime.now(datetime.timezone.utc).isoformat()
        self._request_status = request_status if request_status != "Pending" else kwargs.get("requestStatus", "Pending")
        self._intended_purpose = (intended_purpose or kwargs.get("intendedPurpose", "")).strip()
        self._admin_notes = (admin_notes or kwargs.get("adminNotes", "")).strip()
        self._reviewed_by = reviewed_by or kwargs.get("reviewedBy")
        self._reviewed_at = reviewed_at or kwargs.get("reviewedAt")

    @property
    def request_id(self):
        return self._request_id

    @property
    def organization_id(self):
        return self._organization_id

    @property
    def batch_id(self):
        return self._batch_id

    @property
    def requested_quantity_kg(self):
        return self._requested_quantity_kg

    @property
    def allocated_quantity_kg(self):
        return self._allocated_quantity_kg

    @property
    def request_status(self):
        return self._request_status

    def approve_request(self, allocated_qty_kg: float, admin_id: str, notes=""):
        if self._request_status != "Pending":
            raise ValueError(f"Cannot approve request currently in '{self._request_status}' status.")
        qty = float(allocated_qty_kg)
        if qty <= 0 or qty > self._requested_quantity_kg:
            raise ValueError("Allocated quantity must be positive and cannot exceed requested quantity.")
        
        self._allocated_quantity_kg = qty
        self._request_status = "Approved"
        self._admin_notes = notes
        self._reviewed_by = admin_id
        self._reviewed_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    def mark_allocated(self):
        if self._request_status != "Approved":
            raise ValueError("Only approved requests can transition to Allocated.")
        self._request_status = "Allocated"

    def mark_completed(self):
        self._request_status = "Completed"

    def reject_request(self, admin_id: str, reason: str):
        if self._request_status != "Pending":
            raise ValueError(f"Cannot reject request currently in '{self._request_status}' status.")
        self._request_status = "Rejected"
        self._admin_notes = reason
        self._reviewed_by = admin_id
        self._reviewed_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    def cancel_request(self, user_id: str):
        if self._request_status not in ["Pending"]:
            raise ValueError("Only pending requests can be cancelled.")
        self._request_status = "Cancelled"
        self._admin_notes = f"Cancelled by user {user_id}"

    def to_dict(self):
        return {
            "requestId": self._request_id,
            "organizationId": self._organization_id,
            "organizationName": self._organization_name,
            "batchId": self._batch_id,
            "textileType": self._textile_type,
            "requestedQuantityKg": self._requested_quantity_kg,
            "allocatedQuantityKg": self._allocated_quantity_kg,
            "requestDate": self._request_date,
            "requestStatus": self._request_status,
            "intendedPurpose": self._intended_purpose,
            "adminNotes": self._admin_notes,
            "reviewedBy": self._reviewed_by,
            "reviewedAt": self._reviewed_at
        }
