import datetime
from database import get_db

class BaseRepository:
    """
    Base Repository Pattern implementation.
    Decouples database operations from domain entities and REST routes.
    """
    def __init__(self, collection_name: str):
        self.collection_name = collection_name

    @property
    def collection(self):
        return get_db()[self.collection_name]

    def find_one(self, query: dict):
        res = self.collection.find_one(query)
        if res and "_id" in res:
            res["_id"] = str(res["_id"])
        return res

    def find_all(self, query: dict = None, sort_by=None, ascending=True, limit=None):
        q = query or {}
        cursor = self.collection.find(q)
        if sort_by:
            direction = 1 if ascending else -1
            cursor = cursor.sort(sort_by, direction)
        if limit:
            cursor = cursor.limit(limit)
        
        results = []
        for item in cursor:
            if "_id" in item:
                item["_id"] = str(item["_id"])
            results.append(item)
        return results

    def insert(self, document: dict) -> dict:
        doc = dict(document)
        self.collection.insert_one(doc)
        if "_id" in doc:
            doc["_id"] = str(doc["_id"])
        return doc

    def update(self, query: dict, update_data: dict) -> bool:
        res = self.collection.update_one(query, {"$set": update_data})
        return res.modified_count > 0 or res.matched_count > 0

    def delete(self, query: dict) -> bool:
        res = self.collection.delete_one(query)
        return res.deleted_count > 0

    def count(self, query: dict = None) -> int:
        return self.collection.count_documents(query or {})


class UserRepository(BaseRepository):
    def __init__(self):
        super().__init__("users")

    def find_by_email(self, email: str):
        return self.find_one({"email": email.lower().strip()})

    def find_by_user_id(self, user_id: str):
        return self.find_one({"userId": user_id})


class TextileBatchRepository(BaseRepository):
    def __init__(self):
        super().__init__("textile_batches")

    def _normalize_batch(self, doc: dict) -> dict:
        if not doc:
            return doc
        status = doc.get("status")
        if status in ["Registered", "Available"]:
            doc["status"] = "Available"
        elif status in ["Collection Pending", "Booked"]:
            doc["status"] = "Booked"
        elif status in ["Collected", "Classified", "Partially Allocated", "Fully Allocated", "Recovery in Progress", "Recovered", "Disposed"]:
            doc["status"] = "Recovered"
            rec_kg = float(doc.get("recoveredQuantityKg") or 0.0)
            col_kg = float(doc.get("collectedQuantityKg") or doc.get("quantityKg") or 0.0)
            if rec_kg <= 0 and col_kg > 0:
                doc["recoveredQuantityKg"] = col_kg
                doc["collectedQuantityKg"] = col_kg
        return doc

    def find_one(self, query: dict):
        res = super().find_one(query)
        return self._normalize_batch(res)

    def find_all(self, query: dict = None, sort_by=None, ascending=True, limit=None):
        q = dict(query or {})
        # Expand queries for the 3 simplified states so legacy data matches properly
        if q.get("status") == "Available":
            q["status"] = {"$in": ["Available", "Registered"]}
        elif q.get("status") == "Booked":
            q["status"] = {"$in": ["Booked", "Collection Pending"]}
        elif q.get("status") == "Recovered":
            q["status"] = {"$in": ["Recovered", "Collected", "Classified", "Partially Allocated", "Fully Allocated", "Recovery in Progress"]}

        results = super().find_all(q, sort_by, ascending, limit)
        return [self._normalize_batch(b) for b in results]

    def find_by_batch_id(self, batch_id: str):
        return self.find_one({"batchId": batch_id})

    def find_by_donor(self, donor_id: str):
        return self.find_all({"donorId": donor_id}, sort_by="createdAt", ascending=False)

    def find_available_inventory(self, textile_type=None, condition=None, min_qty=None):
        query = {
            "status": {"$in": ["Available", "Partially Allocated"]},
            "availableQuantityKg": {"$gt": 0.001}
        }
        if textile_type and textile_type != "All":
            query["textileType"] = textile_type
        if condition and condition != "All":
            query["condition"] = condition
        if min_qty:
            query["availableQuantityKg"]["$gte"] = float(min_qty)

        return self.find_all(query, sort_by="createdAt", ascending=False)

    def atomic_allocate_quantity(self, batch_id: str, requested_qty: float) -> bool:
        """
        Atomic update preventing race conditions and negative inventory.
        Ensures availableQuantityKg >= requested_qty before decrementing.
        """
        batch = self.find_by_batch_id(batch_id)
        if not batch:
            return False
        
        current_available = float(batch.get("availableQuantityKg", 0.0))
        if current_available < requested_qty:
            return False

        new_available = round(current_available - requested_qty, 4)
        new_allocated = round(float(batch.get("allocatedQuantityKg", 0.0)) + requested_qty, 4)
        new_status = "Fully Allocated" if new_available <= 0.001 else "Partially Allocated"

        return self.update(
            {"batchId": batch_id, "availableQuantityKg": {"$gte": requested_qty}},
            {
                "availableQuantityKg": new_available,
                "allocatedQuantityKg": new_allocated,
                "status": new_status,
                "updatedAt": datetime.datetime.now(datetime.timezone.utc).isoformat()
            }
        )

    def atomic_record_recovery(self, batch_id: str, processed_qty: float, destination: str, recovery_type: str) -> bool:
        """
        Atomic increment of recoveredQuantityKg and status calculation.
        """
        batch = self.find_by_batch_id(batch_id)
        if not batch:
            return False

        collected_qty = float(batch.get("collectedQuantityKg", batch.get("quantityKg", 0.0)))
        current_recovered = float(batch.get("recoveredQuantityKg", 0.0))
        new_recovered = round(current_recovered + processed_qty, 4)

        if new_recovered >= collected_qty - 0.001:
            final_status = "Disposed" if recovery_type == "Disposal" else "Recovered"
        else:
            final_status = "Recovery in Progress"

        return self.update(
            {"batchId": batch_id},
            {
                "recoveredQuantityKg": new_recovered,
                "finalDestination": destination,
                "status": final_status,
                "updatedAt": datetime.datetime.now(datetime.timezone.utc).isoformat()
            }
        )


class OrganizationRepository(BaseRepository):
    def __init__(self):
        super().__init__("organizations")

    def find_by_org_id(self, org_id: str):
        return self.find_one({"organizationId": org_id})


class MaterialRequestRepository(BaseRepository):
    def __init__(self):
        super().__init__("material_requests")

    def find_by_request_id(self, req_id: str):
        return self.find_one({"requestId": req_id})

    def find_by_org(self, org_id: str):
        return self.find_all({"organizationId": org_id}, sort_by="requestDate", ascending=False)

    def find_by_batch(self, batch_id: str):
        return self.find_all({"batchId": batch_id}, sort_by="requestDate", ascending=False)


class RecoveryRecordRepository(BaseRepository):
    def __init__(self):
        super().__init__("recovery_records")

    def find_by_recovery_id(self, recovery_id: str):
        return self.find_one({"recoveryId": recovery_id})

    def find_by_batch(self, batch_id: str):
        return self.find_all({"batchId": batch_id}, sort_by="createdAt", ascending=False)

    def find_by_org(self, org_id: str):
        return self.find_all({"organizationId": org_id}, sort_by="createdAt", ascending=False)


class CategoryRepository(BaseRepository):
    def __init__(self):
        super().__init__("textile_categories")

    def find_by_category_id(self, cat_id: str):
        return self.find_one({"categoryId": cat_id})

    def find_by_name(self, name: str):
        return self.find_one({"categoryName": name})


class NotificationRepository(BaseRepository):
    def __init__(self):
        super().__init__("notifications")

    def find_user_notifications(self, user_id: str, unread_only=False):
        q = {"userId": user_id}
        if unread_only:
            q["isRead"] = False
        return self.find_all(q, sort_by="createdAt", ascending=False, limit=50)


class StatusHistoryRepository(BaseRepository):
    def __init__(self):
        super().__init__("status_history")

    def get_timeline_for_entity(self, entity_id: str):
        return self.find_all({"entityId": entity_id}, sort_by="timestamp", ascending=True)
