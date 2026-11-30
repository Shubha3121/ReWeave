import unittest
from app import create_app
from database import DatabaseManager

class ReWeaveTwoRoleWorkflowTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = create_app()
        cls.client = cls.app.test_client()
        db = DatabaseManager().db
        db.users.delete_many({})
        db.textile_batches.delete_many({})
        db.recovery_records.delete_many({})
        db.notifications.delete_many({})
        db.status_history.delete_many({})

    def test_donor_and_collector_streamlined_workflow(self):
        print("\n=======================================================")
        print("TESTING STREAMLINED 2-ROLE WORKFLOW: DONOR & COLLECTOR")
        print("=======================================================")

        # 1. Register Donor
        donor_res = self.client.post("/api/auth/register", json={
            "name": "Sophia Chen",
            "email": "donor@test.com",
            "password": "Password123!",
            "role": "donor",
            "phone": "+1234567890"
        })
        self.assertEqual(donor_res.status_code, 201)
        donor_token = donor_res.get_json()["token"]
        donor_headers = {"Authorization": f"Bearer {donor_token}"}
        print("  ✓ Donor registered successfully")

        # 2. Register Collector
        collector_res = self.client.post("/api/auth/register", json={
            "name": "Marcus Vance",
            "email": "collector@test.com",
            "password": "Password123!",
            "role": "collector",
            "phone": "+1987654321"
        })
        self.assertEqual(collector_res.status_code, 201)
        collector_token = collector_res.get_json()["token"]
        collector_headers = {"Authorization": f"Bearer {collector_token}"}
        print("  ✓ Collector registered successfully")

        # 3. Donor registers 20 kg of Cotton -> Initial Status: Available
        batch_res = self.client.post("/api/batches/register", headers=donor_headers, json={
            "textileType": "Cotton",
            "quantityKg": 20.0,
            "condition": "Good condition",
            "source": "Household",
            "collectionAddress": "742 Evergreen Terrace",
            "collectionDate": "2026-12-05",
            "description": "Bag of cotton shirts."
        })
        self.assertEqual(batch_res.status_code, 201)
        batch_data = batch_res.get_json()["batch"]
        batch_id = batch_data["batchId"]
        self.assertEqual(batch_data["status"], "Available")
        print(f"  ✓ Donor registered batch: {batch_id} (Status: Available, 20 kg)")

        # 4. Collector books pickup -> Status: Booked
        book_res = self.client.put(f"/api/batches/{batch_id}/book", headers=collector_headers, json={
            "collectionDate": "2026-12-05",
            "notes": "Route scheduled for 10am."
        })
        self.assertEqual(book_res.status_code, 200)
        self.assertEqual(book_res.get_json()["batch"]["status"], "Booked")
        print("  ✓ Collector booked pickup: status transitioned to Booked")

        # 5. Collector verifies on-site pickup -> Status: Recovered
        collect_res = self.client.put(f"/api/batches/{batch_id}/collect", headers=collector_headers, json={
            "collectedQuantityKg": 20.0,
            "recoveryMethod": "Donation",
            "destination": "Community Shelter Relief Center - Distributed to families",
            "notes": "Weighed on portable digital scale."
        })
        self.assertEqual(collect_res.status_code, 200)
        batch_collected = collect_res.get_json()["batch"]
        self.assertEqual(batch_collected["status"], "Recovered")
        self.assertEqual(batch_collected["recoveredQuantityKg"], 20.0)
        print("  ✓ Collector verified pickup: status transitioned to Recovered (20 kg)")

        # 6. Donor views tracking details
        track_res = self.client.get(f"/api/batches/{batch_id}", headers=donor_headers)
        self.assertEqual(track_res.status_code, 200)
        track_data = track_res.get_json()
        self.assertEqual(track_data["batch"]["status"], "Recovered")
        self.assertEqual(len(track_data["recoveryRecords"]), 1)
        print("  ✓ Donor tracks batch: Status is Recovered, Destination visible")

        # 7. Check sustainability metrics
        stats_res = self.client.get("/api/stats/sustainability")
        self.assertEqual(stats_res.status_code, 200)
        metrics = stats_res.get_json()["metrics"]
        self.assertEqual(metrics["totalRegisteredKg"], 20.0)
        self.assertEqual(metrics["totalCollectedKg"], 20.0)
        self.assertEqual(metrics["totalRecoveredKg"], 20.0)
        self.assertEqual(metrics["recoveryRate"], 100.0)
        print("  ✓ Sustainability Recovery Rate = 100.0% (20 kg recovered / 20 kg collected)")

        # 9. Verify Polymorphic Dashboards
        donor_dash = self.client.get("/api/auth/dashboard", headers=donor_headers).get_json()
        self.assertEqual(donor_dash["role"], "donor")
        self.assertEqual(donor_dash["summary"]["totalRegisteredKg"], 20.0)

        collector_dash = self.client.get("/api/auth/dashboard", headers=collector_headers).get_json()
        self.assertEqual(collector_dash["role"], "collector")
        self.assertEqual(collector_dash["summary"]["totalCollectedKg"], 20.0)
        print("  ✓ Polymorphic dashboards verified for Donor & Collector")

        print("\n=======================================================")
        print("2-ROLE STREAMLINED WORKFLOW TEST PASSED WITH 100% SUCCESS!")
        print("=======================================================\n")

if __name__ == "__main__":
    unittest.main()
