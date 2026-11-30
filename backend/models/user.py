import bcrypt
import datetime
import uuid

class User:
    """
    Base User Domain Class (OOAD Base Entity)
    Demonstrates Encapsulation, Abstraction, and Information Hiding.
    Supports flexible arguments for seamless polymorphic instantiation.
    """
    def __init__(self, user_id=None, name="", email="", phone="", role="donor",
                 password_hash=None, created_at=None, **kwargs):
        uid = user_id or kwargs.get("userId")
        self._user_id = uid or str(uuid.uuid4())
        
        self._name = (name or kwargs.get("name", "")).strip()
        
        raw_email = email or kwargs.get("email", "")
        self._email = raw_email.lower().strip() if raw_email else ""
        
        self._phone = (phone or kwargs.get("phone", "")).strip()
        self._role = role or kwargs.get("role", "donor")
        
        self._password_hash = password_hash or kwargs.get("passwordHash")
        self._created_at = created_at or kwargs.get("createdAt") or datetime.datetime.now(datetime.timezone.utc).isoformat()
        self._is_active = kwargs.get("isActive", True)
        self._organization_id = kwargs.get("organizationId") or kwargs.get("organization_id")

    @property
    def user_id(self):
        return self._user_id

    @property
    def name(self):
        return self._name

    @name.setter
    def name(self, val):
        if not val or len(val.strip()) < 2:
            raise ValueError("Name must be at least 2 characters long.")
        self._name = val.strip()

    @property
    def email(self):
        return self._email

    @property
    def phone(self):
        return self._phone

    @phone.setter
    def phone(self, val):
        self._phone = val.strip() if val else ""

    @property
    def role(self):
        return self._role

    @property
    def password_hash(self):
        return self._password_hash

    @property
    def is_active(self):
        return self._is_active

    @property
    def created_at(self):
        return self._created_at

    @property
    def organization_id(self):
        return self._organization_id

    @organization_id.setter
    def organization_id(self, val):
        self._organization_id = val

    def set_password(self, plain_password: str):
        if not plain_password or len(plain_password) < 6:
            raise ValueError("Password must be at least 6 characters.")
        salt = bcrypt.gensalt(rounds=12)
        self._password_hash = bcrypt.hashpw(plain_password.encode('utf-8'), salt).decode('utf-8')

    def check_password(self, plain_password: str) -> bool:
        if not self._password_hash or not plain_password:
            return False
        return bcrypt.checkpw(plain_password.encode('utf-8'), self._password_hash.encode('utf-8'))

    def update_profile(self, name=None, phone=None):
        if name:
            self.name = name
        if phone is not None:
            self.phone = phone

    def logout(self):
        return {"status": "success", "message": f"User {self._email} logged out successfully."}

    def get_dashboard(self, db_context):
        raise NotImplementedError("Subclasses must implement get_dashboard")

    def to_dict(self, include_sensitive=False):
        data = {
            "userId": self._user_id,
            "name": self._name,
            "email": self._email,
            "phone": self._phone,
            "role": self._role,
            "organizationId": self._organization_id,
            "isActive": self._is_active,
            "createdAt": self._created_at
        }
        if include_sensitive:
            data["passwordHash"] = self._password_hash
        return data


class Donor(User):
    """
    Donor Domain Subclass.
    Represents individuals, households, stores, and manufacturers registering textile waste.
    """
    def __init__(self, **kwargs):
        kwargs["role"] = "donor"
        super().__init__(**kwargs)

    def get_dashboard(self, db_context):
        batches_col = db_context.get_collection("textile_batches")
        user_batches = list(batches_col.find({"donorId": self.user_id}))
        
        total_registered = len(user_batches)
        total_weight_kg = sum(float(b.get("quantityKg", 0.0)) for b in user_batches)
        collected_kg = sum(float(b.get("collectedQuantityKg", 0.0)) for b in user_batches if b.get("collectedQuantityKg"))
        recovered_kg = sum(float(b.get("recoveredQuantityKg", 0.0)) for b in user_batches if b.get("recoveredQuantityKg"))
        
        available_count = sum(1 for b in user_batches if b.get("status") in ["Available", "Registered"])
        booked_count = sum(1 for b in user_batches if b.get("status") in ["Booked", "Collection Pending"])
        recovered_count = sum(1 for b in user_batches if b.get("status") in ["Recovered", "Disposed", "Collected"])

        return {
            "role": "donor",
            "userId": self.user_id,
            "summary": {
                "totalBatches": total_registered,
                "totalRegisteredKg": round(total_weight_kg, 2),
                "totalCollectedKg": round(collected_kg, 2),
                "totalRecoveredKg": round(recovered_kg, 2),
                "availableCount": available_count,
                "bookedCount": booked_count,
                "recoveredCount": recovered_count,
                "pendingCollections": available_count + booked_count,
                "completedDonations": recovered_count
            },
            "recentDonations": [
                {
                    "batchId": b.get("batchId"),
                    "textileType": b.get("textileType"),
                    "quantityKg": b.get("quantityKg"),
                    "condition": b.get("condition"),
                    "status": b.get("status"),
                    "collectionDate": b.get("collectionDate"),
                    "finalDestination": b.get("finalDestination", "In recovery pipeline")
                } for b in user_batches[:5]
            ]
        }


class Collector(User):
    """
    Collector Domain Subclass.
    Unified operator role combining collection logistics, material inspection,
    classification, recovery routing, and sustainability auditing.
    """
    def __init__(self, **kwargs):
        kwargs["role"] = "collector"
        super().__init__(**kwargs)

    def get_dashboard(self, db_context):
        batches_col = db_context.get_collection("textile_batches")
        recoveries_col = db_context.get_collection("recovery_records")
        users_col = db_context.get_collection("users")

        batches = list(batches_col.find({}))
        available_pickups = [b for b in batches if b.get("status") in ["Available", "Registered"]]
        booked_pickups = [b for b in batches if b.get("status") in ["Booked", "Collection Pending"]]
        recovered_batches = [b for b in batches if b.get("status") in ["Recovered", "Disposed", "Collected", "Classified"]]

        total_registered_kg = sum(float(b.get("quantityKg", 0.0)) for b in batches)
        total_collected_kg = sum(float(b.get("collectedQuantityKg", 0.0)) for b in batches if b.get("collectedQuantityKg"))
        total_recovered_kg = sum(float(b.get("recoveredQuantityKg", 0.0)) for b in batches if b.get("recoveredQuantityKg"))
        if total_recovered_kg == 0 and total_collected_kg > 0:
            total_recovered_kg = total_collected_kg
        
        recovery_rate = (total_recovered_kg / total_collected_kg * 100) if total_collected_kg > 0 else 0.0
        total_donors = users_col.count_documents({"role": "donor"})

        return {
            "role": "collector",
            "userId": self.user_id,
            "summary": {
                "totalBatches": len(batches),
                "availableCount": len(available_pickups),
                "bookedCount": len(booked_pickups),
                "recoveredCount": len(recovered_batches),
                "pendingPickupsCount": len(available_pickups) + len(booked_pickups),
                "totalRegisteredKg": round(total_registered_kg, 2),
                "totalCollectedKg": round(total_collected_kg, 2),
                "totalRecoveredKg": round(total_recovered_kg, 2),
                "recoveryRate": round(recovery_rate, 2),
                "totalDonors": total_donors,
            },
            "recentPickups": [
                {
                    "batchId": b.get("batchId"),
                    "donorName": b.get("donorName", "Anonymous"),
                    "textileType": b.get("textileType"),
                    "quantityKg": b.get("quantityKg"),
                    "collectionDate": b.get("collectionDate"),
                    "collectionAddress": b.get("collectionAddress"),
                    "status": b.get("status")
                } for b in (booked_pickups + available_pickups)[:5]
            ]
        }


# Aliases for backwards compatibility with any legacy tests
class CollectionStaff(Collector):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self._role = "collector"

class Administrator(Collector):
    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self._role = "collector"

class OrganizationUser(User):
    def __init__(self, **kwargs):
        kwargs["role"] = "collector"
        super().__init__(**kwargs)
    def get_dashboard(self, db_context):
        return Collector.get_dashboard(self, db_context)
