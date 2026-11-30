import uuid
import datetime

class RecoveryRecord:
    VALID_RECOVERY_TYPES = [
        "Direct reuse", "Repair", "Donation", "Upcycling", "Recycling", "Disposal"
    ]
    VALID_VERIFICATION_STATUSES = ["Pending", "Verified", "Rejected"]

    def __init__(self, recovery_id=None, batch_id=None, organization_id=None,
                 request_id=None, recovery_type="Donation", processed_quantity_kg=0.0,
                 recovery_date=None, final_destination="", additional_remarks="",
                 verification_status="Pending", verified_by=None, verified_at=None, created_at=None, **kwargs):
        
        rid = recovery_id or kwargs.get("recoveryId")
        self._recovery_id = rid or f"REC-{datetime.datetime.now().strftime('%Y%m')}-{str(uuid.uuid4())[:6].upper()}"
        
        self._batch_id = batch_id or kwargs.get("batchId")
        self._organization_id = organization_id or kwargs.get("organizationId")
        self._request_id = request_id or kwargs.get("requestId")
        
        rtype = recovery_type if recovery_type != "Donation" else kwargs.get("recoveryType", "Donation")
        self._recovery_type = rtype if rtype in self.VALID_RECOVERY_TYPES else "Donation"
        
        p_qty = processed_quantity_kg if processed_quantity_kg != 0.0 else kwargs.get("processedQuantityKg", 0.0)
        self._processed_quantity_kg = float(p_qty)
        
        self._recovery_date = recovery_date or kwargs.get("recoveryDate") or datetime.date.today().isoformat()
        self._final_destination = (final_destination or kwargs.get("finalDestination", "")).strip()
        self._additional_remarks = (additional_remarks or kwargs.get("additionalRemarks", "")).strip()
        self._verification_status = verification_status if verification_status != "Pending" else kwargs.get("verificationStatus", "Pending")
        self._verified_by = verified_by or kwargs.get("verifiedBy")
        self._verified_at = verified_at or kwargs.get("verifiedAt")
        self._created_at = created_at or kwargs.get("createdAt") or datetime.datetime.now(datetime.timezone.utc).isoformat()

    @property
    def recovery_id(self):
        return self._recovery_id

    @property
    def batch_id(self):
        return self._batch_id

    @property
    def organization_id(self):
        return self._organization_id

    @property
    def request_id(self):
        return self._request_id

    @property
    def recovery_type(self):
        return self._recovery_type

    @property
    def processed_quantity_kg(self):
        return self._processed_quantity_kg

    @property
    def verification_status(self):
        return self._verification_status

    def verify_record(self, admin_id: str, notes=""):
        self._verification_status = "Verified"
        self._verified_by = admin_id
        self._verified_at = datetime.datetime.now(datetime.timezone.utc).isoformat()
        if notes:
            self._additional_remarks += f" [Admin Verified: {notes}]"

    def reject_record(self, admin_id: str, reason=""):
        self._verification_status = "Rejected"
        self._verified_by = admin_id
        self._verified_at = datetime.datetime.now(datetime.timezone.utc).isoformat()
        if reason:
            self._additional_remarks += f" [Admin Rejected: {reason}]"

    def to_dict(self):
        return {
            "recoveryId": self._recovery_id,
            "batchId": self._batch_id,
            "organizationId": self._organization_id,
            "requestId": self._request_id,
            "recoveryType": self._recovery_type,
            "processedQuantityKg": self._processed_quantity_kg,
            "recoveryDate": self._recovery_date,
            "finalDestination": self._final_destination,
            "additionalRemarks": self._additional_remarks,
            "verificationStatus": self._verification_status,
            "verifiedBy": self._verified_by,
            "verifiedAt": self._verified_at,
            "createdAt": self._created_at
        }
