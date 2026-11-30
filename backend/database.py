import os
import json
import logging
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
import mongomock
from config import Config

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ReWeave-DB")

class DatabaseManager:
    """
    Singleton Database Manager using Repository pattern foundations.
    Provides robust connection to MongoDB with seamless fallback to mongomock
    for smooth local execution across varying development environments.
    """
    _instance = None
    _client = None
    _db = None
    _is_mock = False

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(DatabaseManager, cls).__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        live_client = None
        try:
            # Attempt real MongoDB connection
            live_client = MongoClient(
                Config.MONGO_URI, 
                serverSelectionTimeoutMS=800,
                connectTimeoutMS=800
            )
            # Verify server connection
            live_client.admin.command('ping')
            self._client = live_client
            self._db = self._client[Config.DB_NAME]
            self._is_mock = False
            logger.info(f"Connected successfully to live MongoDB at {Config.MONGO_URI}")
        except (ConnectionFailure, ServerSelectionTimeoutError, Exception) as e:
            if live_client:
                try:
                    live_client.close()
                except Exception:
                    pass
            logger.info("Live MongoDB not available. Initializing mock MongoDB engine.")
            self._client = mongomock.MongoClient()
            self._db = self._client[Config.DB_NAME]
            self._is_mock = True

        self._ensure_indexes()

    def _ensure_indexes(self):
        try:
            self._db.users.create_index([("email", ASCENDING)], unique=True)
            self._db.users.create_index([("userId", ASCENDING)], unique=True)
            self._db.textile_batches.create_index([("batchId", ASCENDING)], unique=True)
            self._db.organizations.create_index([("organizationId", ASCENDING)], unique=True)
            self._db.material_requests.create_index([("requestId", ASCENDING)], unique=True)
            self._db.recovery_records.create_index([("recoveryId", ASCENDING)], unique=True)
            self._db.textile_categories.create_index([("categoryId", ASCENDING)], unique=True)
            self._db.notifications.create_index([("userId", ASCENDING), ("createdAt", DESCENDING)])

            # Auto-align existing batches to the 3 states: Available, Booked, Recovered
            self._db.textile_batches.update_many(
                {"status": "Registered"},
                {"$set": {"status": "Available"}}
            )
            self._db.textile_batches.update_many(
                {"status": "Collection Pending"},
                {"$set": {"status": "Booked"}}
            )
            self._db.textile_batches.update_many(
                {"status": {"$in": ["Collected", "Classified", "Partially Allocated", "Fully Allocated", "Recovery in Progress"]}},
                {"$set": {"status": "Recovered"}}
            )
            for b in self._db.textile_batches.find({"status": "Recovered"}):
                c_kg = float(b.get("collectedQuantityKg") or b.get("quantityKg") or 0.0)
                r_kg = float(b.get("recoveredQuantityKg") or 0.0)
                if r_kg <= 0 and c_kg > 0:
                    self._db.textile_batches.update_one(
                        {"_id": b["_id"]},
                        {"$set": {"recoveredQuantityKg": c_kg, "collectedQuantityKg": c_kg}}
                    )
        except Exception as e:
            logger.debug(f"Index creation note: {e}")

    @property
    def db(self):
        return self._db

    @property
    def is_mock(self):
        return self._is_mock

    def get_collection(self, name: str):
        return self._db[name]

def get_db():
    return DatabaseManager().db
