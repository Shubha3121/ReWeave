import uuid
import datetime

class TextileBatch:
    """
    TextileBatch Domain Entity.
    Tracks textile material batches across the complete recovery lifecycle.
    Supports both snake_case and camelCase parameters for seamless serialization.
    """
    VALID_CATEGORIES = [
        "Cotton", "Denim", "Wool", "Polyester", "Silk", "Linen", "Mixed fabric", "Other"
    ]
    VALID_CONDITIONS = [
        "Good condition", "Slightly damaged", "Heavily damaged", "Fabric scraps", "Unusable"
    ]
    VALID_SOURCES = [
        "Household", "Clothing store", "Garment manufacturer", "Tailoring unit", "Other"
    ]
    VALID_STATUSES = [
        "Available", "Booked", "Recovered",
        "Registered", "Collection Pending", "Collected", "Classified",
        "Partially Allocated", "Fully Allocated", "Recovery in Progress", "Disposed"
    ]

    def __init__(self, batch_id=None, donor_id=None, donor_name="", donor_email="",
                 textile_type="Cotton", quantity_kg=0.0, collected_quantity_kg=0.0,
                 available_quantity_kg=0.0, allocated_quantity_kg=0.0, recovered_quantity_kg=0.0,
                 condition="Good condition", source="Household", collection_address="",
                 collection_date=None, description="", image_url=None, status="Available",
                 recommended_recovery=None, classification_reason=None, inspection_notes="",
                 inspected_by=None, final_destination=None, created_at=None, updated_at=None, **kwargs):
        
        bid = batch_id or kwargs.get("batchId")
        self._batch_id = bid or f"BATCH-{datetime.datetime.now().strftime('%Y%m')}-{str(uuid.uuid4())[:6].upper()}"
        
        self._donor_id = donor_id or kwargs.get("donorId")
        self._donor_name = donor_name or kwargs.get("donorName", "")
        self._donor_email = donor_email or kwargs.get("donorEmail", "")
        
        self._textile_type = textile_type if textile_type != "Cotton" else kwargs.get("textileType", "Cotton")
        
        q_kg = quantity_kg if quantity_kg != 0.0 else kwargs.get("quantityKg", 0.0)
        self._quantity_kg = float(q_kg)
        
        c_qty = collected_quantity_kg if collected_quantity_kg != 0.0 else kwargs.get("collectedQuantityKg", 0.0)
        self._collected_quantity_kg = float(c_qty or 0.0)
        
        av_qty = available_quantity_kg if available_quantity_kg != 0.0 else kwargs.get("availableQuantityKg", 0.0)
        self._available_quantity_kg = float(av_qty or 0.0)
        
        al_qty = allocated_quantity_kg if allocated_quantity_kg != 0.0 else kwargs.get("allocatedQuantityKg", 0.0)
        self._allocated_quantity_kg = float(al_qty or 0.0)
        
        rec_qty = recovered_quantity_kg if recovered_quantity_kg != 0.0 else kwargs.get("recoveredQuantityKg", 0.0)
        self._recovered_quantity_kg = float(rec_qty or 0.0)
        
        self._condition = condition if condition != "Good condition" else kwargs.get("condition", "Good condition")
        self._source = source if source != "Household" else kwargs.get("source", "Household")
        self._collection_address = collection_address or kwargs.get("collectionAddress", "")
        self._collection_date = collection_date or kwargs.get("collectionDate")
        self._description = description or kwargs.get("description", "")
        self._image_url = image_url or kwargs.get("imageUrl")

        raw_status = status if status != "Registered" else kwargs.get("status", "Available")
        if raw_status in ["Registered", "Available"]:
            self._status = "Available"
        elif raw_status in ["Collection Pending", "Booked"]:
            self._status = "Booked"
        elif raw_status in ["Collected", "Classified", "Recovered", "Partially Allocated", "Fully Allocated", "Recovery in Progress"]:
            self._status = "Recovered"
        else:
            self._status = raw_status
        
        self._recommended_recovery = recommended_recovery or kwargs.get("recommendedRecovery")
        self._classification_reason = classification_reason or kwargs.get("classificationReason")
        self._inspection_notes = inspection_notes or kwargs.get("inspectionNotes", "")
        self._inspected_by = inspected_by or kwargs.get("inspectedBy")
        self._final_destination = final_destination or kwargs.get("finalDestination")
        
        self._created_at = created_at or kwargs.get("createdAt") or datetime.datetime.now(datetime.timezone.utc).isoformat()
        self._updated_at = updated_at or kwargs.get("updatedAt") or self._created_at

    # Getters
    @property
    def batch_id(self):
        return self._batch_id

    @property
    def donor_id(self):
        return self._donor_id

    @property
    def textile_type(self):
        return self._textile_type

    @property
    def quantity_kg(self):
        return self._quantity_kg

    @property
    def collected_quantity_kg(self):
        return self._collected_quantity_kg

    @property
    def available_quantity_kg(self):
        return self._available_quantity_kg

    @property
    def allocated_quantity_kg(self):
        return self._allocated_quantity_kg

    @property
    def recovered_quantity_kg(self):
        return self._recovered_quantity_kg

    @property
    def status(self):
        return self._status

    @property
    def condition(self):
        return self._condition

    def update_details(self, textile_type=None, quantity_kg=None, condition=None, source=None,
                       collection_address=None, collection_date=None, description=None, image_url=None):
        if self._status not in ["Available", "Registered", "Collection Pending", "Booked"]:
            raise ValueError(f"Cannot edit batch details in status: {self._status}")
        
        if textile_type:
            self._textile_type = textile_type
        if quantity_kg is not None:
            if float(quantity_kg) <= 0:
                raise ValueError("Quantity must be greater than zero.")
            self._quantity_kg = float(quantity_kg)
        if condition:
            self._condition = condition
        if source:
            self._source = source
        if collection_address:
            self._collection_address = collection_address
        if collection_date:
            self._collection_date = collection_date
        if description is not None:
            self._description = description
        if image_url is not None:
            self._image_url = image_url
            
        self._updated_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    def book_pickup(self, staff_id, collection_date=None, notes=""):
        self._status = "Booked"
        self._inspected_by = staff_id
        if collection_date:
            self._collection_date = collection_date
        if notes:
            self._inspection_notes = notes
        self._updated_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    def mark_collected(self, actual_kg, staff_id, notes="", method=None, destination=None):
        if float(actual_kg) <= 0:
            raise ValueError("Collected quantity must be greater than 0.")
        self._collected_quantity_kg = float(actual_kg)
        self._recovered_quantity_kg = float(actual_kg)
        self._available_quantity_kg = 0.0
        self._allocated_quantity_kg = float(actual_kg)
        self._status = "Recovered"
        self._recommended_recovery = method or "Donation / Direct Reuse"
        self._final_destination = destination or "Community Reuse & Distribution Hub"
        self._inspection_notes = notes
        self._inspected_by = staff_id
        self._updated_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    def classify_material(self, recommended_method, reason, staff_id, override_notes=None):
        self._recommended_recovery = recommended_method
        self._classification_reason = reason
        self._inspected_by = staff_id
        if override_notes:
            self._inspection_notes = override_notes
        self._status = "Available"
        self._available_quantity_kg = self._collected_quantity_kg
        self._updated_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    def allocate_quantity(self, qty_kg: float):
        qty = float(qty_kg)
        if qty <= 0:
            raise ValueError("Allocated quantity must be positive.")
        if qty > round(self._available_quantity_kg, 4):
            raise ValueError(f"Cannot allocate {qty} kg. Only {self._available_quantity_kg} kg available.")
        
        self._available_quantity_kg = round(self._available_quantity_kg - qty, 4)
        self._allocated_quantity_kg = round(self._allocated_quantity_kg + qty, 4)
        
        if self._available_quantity_kg <= 0.001:
            self._available_quantity_kg = 0.0
            self._status = "Fully Allocated"
        else:
            self._status = "Partially Allocated"
            
        self._updated_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    def record_recovered_quantity(self, processed_qty_kg: float, destination: str):
        qty = float(processed_qty_kg)
        if qty <= 0:
            raise ValueError("Processed quantity must be positive.")
        
        self._recovered_quantity_kg = round(self._recovered_quantity_kg + qty, 4)
        self._final_destination = destination
        
        if self._recovered_quantity_kg >= round(self._collected_quantity_kg, 4) - 0.001:
            if self._recommended_recovery == "Disposal":
                self._status = "Disposed"
            else:
                self._status = "Recovered"
        else:
            self._status = "Recovery in Progress"

        self._updated_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    def update_status(self, new_status: str):
        if new_status not in self.VALID_STATUSES:
            raise ValueError(f"Invalid batch status: {new_status}")
        self._status = new_status
        self._updated_at = datetime.datetime.now(datetime.timezone.utc).isoformat()

    def to_dict(self):
        return {
            "batchId": self._batch_id,
            "donorId": self._donor_id,
            "donorName": self._donor_name,
            "donorEmail": self._donor_email,
            "textileType": self._textile_type,
            "quantityKg": self._quantity_kg,
            "collectedQuantityKg": self._collected_quantity_kg,
            "availableQuantityKg": self._available_quantity_kg,
            "allocatedQuantityKg": self._allocated_quantity_kg,
            "recoveredQuantityKg": self._recovered_quantity_kg,
            "condition": self._condition,
            "source": self._source,
            "collectionAddress": self._collection_address,
            "collectionDate": self._collection_date,
            "description": self._description,
            "imageUrl": self._image_url,
            "status": self._status,
            "recommendedRecovery": self._recommended_recovery,
            "classificationReason": self._classification_reason,
            "inspectionNotes": self._inspection_notes,
            "inspectedBy": self._inspected_by,
            "finalDestination": self._final_destination,
            "createdAt": self._created_at,
            "updatedAt": self._updated_at
        }
