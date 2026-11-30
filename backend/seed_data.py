import datetime
import uuid
from config import Config
from database import DatabaseManager, get_db
from patterns.factory import UserFactory
from patterns.repository import (
    UserRepository,
    TextileBatchRepository,
    RecoveryRecordRepository,
    CategoryRepository,
    NotificationRepository,
    StatusHistoryRepository
)
from models.textile_batch import TextileBatch
from models.recovery_record import RecoveryRecord

def seed_database():
    """
    Seeds streamlined demonstration data for 2 user roles:
    1. Donor (Sophia Chen - donor@reweave.org)
    2. Collector (Marcus Vance - collector@reweave.org)
    """
    db = get_db()
    user_repo = UserRepository()
    batch_repo = TextileBatchRepository()
    rec_repo = RecoveryRecordRepository()
    notif_repo = NotificationRepository()
    hist_repo = StatusHistoryRepository()

    print("--- Clearing existing test collections ---")
    db.users.delete_many({})
    db.textile_batches.delete_many({})
    db.recovery_records.delete_many({})
    db.notifications.delete_many({})
    db.status_history.delete_many({})

    print("--- Seeding 2 Primary Users ---")
    # 1. Donor
    donor = UserFactory.create_user(
        role="donor",
        user_id="USR-DONOR-01",
        name="Sophia Chen",
        email="donor@reweave.org",
        phone="+1 (555) 789-0123"
    )
    donor.set_password("Password123!")
    user_repo.insert(donor.to_dict(include_sensitive=True))

    # 2. Collector
    collector = UserFactory.create_user(
        role="collector",
        user_id="USR-COLLECTOR-01",
        name="Marcus Vance",
        email="collector@reweave.org",
        phone="+1 (555) 002-COLLECT"
    )
    collector.set_password("Password123!")
    user_repo.insert(collector.to_dict(include_sensitive=True))

    print("--- Seeding Realistic Textile Batches Across Lifecycle ---")
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    today_str = datetime.date.today().isoformat()

    # Batch 1: Available (registered by donor, ready for booking/collection)
    b1 = TextileBatch(
        batch_id="BATCH-2026-001",
        donor_id=donor.user_id,
        donor_name=donor.name,
        donor_email=donor.email,
        textile_type="Cotton",
        quantity_kg=25.0,
        condition="Good condition",
        source="Household",
        collection_address="742 Evergreen Terrace, Sector 4",
        collection_date=today_str,
        description="Clean surplus cotton shirts and trousers from family wardrobe declutter.",
        status="Available"
    )
    batch_repo.insert(b1.to_dict())
    hist_repo.insert({
        "entityType": "BATCH", "entityId": b1.batch_id, "eventType": "BATCH_REGISTERED",
        "previousStatus": None, "newStatus": "Available", "changedBy": donor.name,
        "notes": "Registered by donor; available for collection.", "timestamp": now_iso
    })

    # Batch 2: Booked (pickup scheduled by collector)
    b2 = TextileBatch(
        batch_id="BATCH-2026-002",
        donor_id=donor.user_id,
        donor_name=donor.name,
        donor_email=donor.email,
        textile_type="Denim",
        quantity_kg=40.0,
        condition="Fabric scraps",
        source="Tailoring unit",
        collection_address="Unit 14, Garment Export Park",
        collection_date=today_str,
        description="Denim fabric off-cuts and trimming rolls.",
        status="Booked",
        inspected_by=collector.user_id,
        inspection_notes="Pickup scheduled with tailoring unit manager."
    )
    batch_repo.insert(b2.to_dict())
    hist_repo.insert({
        "entityType": "BATCH", "entityId": b2.batch_id, "eventType": "BATCH_BOOKED",
        "previousStatus": "Available", "newStatus": "Booked", "changedBy": collector.name,
        "notes": "Collector booked pickup route for today.", "timestamp": now_iso
    })

    # Batch 3: Collected & Directly Recovered
    b3 = TextileBatch(
        batch_id="BATCH-2026-003",
        donor_id=donor.user_id,
        donor_name=donor.name,
        donor_email=donor.email,
        textile_type="Wool",
        quantity_kg=30.0,
        collected_quantity_kg=30.0,
        recovered_quantity_kg=30.0,
        condition="Slightly damaged",
        source="Household",
        collection_address="742 Evergreen Terrace, Sector 4",
        collection_date=today_str,
        description="Winter wool sweaters with minor fraying.",
        status="Recovered",
        recommended_recovery="Repair",
        final_destination="Local Stitch & Repair Co-op - Mended for winter relief",
        classification_reason="High quality wool knitwear suitable for local mending and resale.",
        inspected_by=collector.user_id
    )
    batch_repo.insert(b3.to_dict())
    hist_repo.insert({
        "entityType": "BATCH", "entityId": b3.batch_id, "eventType": "BATCH_RECOVERED",
        "previousStatus": "Registered", "newStatus": "Recovered", "changedBy": collector.name,
        "notes": "Physical collection verified at 30.0 kg. Directly registered as Recovered.", "timestamp": now_iso
    })

    # Batch 4: Fully Recovered
    b4 = TextileBatch(
        batch_id="BATCH-2026-004",
        donor_id=donor.user_id,
        donor_name=donor.name,
        donor_email=donor.email,
        textile_type="Denim",
        quantity_kg=50.0,
        collected_quantity_kg=50.0,
        available_quantity_kg=0.0,
        allocated_quantity_kg=50.0,
        recovered_quantity_kg=50.0,
        condition="Heavily damaged",
        source="Household",
        collection_address="742 Evergreen Terrace, Sector 4",
        collection_date=today_str,
        description="Heavily worn denim jeans with abrasions.",
        status="Recovered",
        recommended_recovery="Upcycling",
        classification_reason="Thick denim weaves optimal for rugged tote bags and tech sleeves.",
        inspected_by=collector.user_id,
        final_destination="EcoLoop Artisan Workshop - Handcrafted 120 recycled denim bags"
    )
    batch_repo.insert(b4.to_dict())

    rec1 = RecoveryRecord(
        recovery_id="REC-2026-001",
        batch_id=b4.batch_id,
        organization_id=collector.user_id,
        recovery_type="Upcycling",
        processed_quantity_kg=50.0,
        recovery_date=today_str,
        final_destination="EcoLoop Artisan Workshop - Handcrafted 120 recycled denim bags",
        additional_remarks="100% of denim converted into circular zero-waste accessories.",
        verification_status="Verified",
        verified_by=collector.user_id,
        verified_at=now_iso
    )
    rec_repo.insert(rec1.to_dict())

    # In-App notification for donor
    notif_repo.insert({
        "notificationId": f"NOTIF-{str(uuid.uuid4())[:8].upper()}",
        "userId": donor.user_id,
        "title": "Textile Waste Recovered!",
        "message": f"Your donated denim batch {b4.batch_id} has been fully recovered via Upcycling!",
        "type": "success",
        "link": f"/batches/{b4.batch_id}",
        "isRead": False,
        "createdAt": now_iso
    })

    print("--- Database seeding completed successfully! ---")
    print(f"Users created: 2 (Donor: donor@reweave.org, Collector: collector@reweave.org) | Batches: 4")

if __name__ == "__main__":
    seed_database()
