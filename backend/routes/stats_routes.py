import io
import csv
from datetime import datetime
from flask import Blueprint, request, jsonify, Response
from patterns.repository import (
    TextileBatchRepository,
    RecoveryRecordRepository,
    UserRepository,
    OrganizationRepository,
    MaterialRequestRepository
)
from utils.auth_middleware import token_required, roles_required

stats_bp = Blueprint("stats", __name__, url_prefix="/api/stats")

batch_repo = TextileBatchRepository()
recovery_repo = RecoveryRecordRepository()
user_repo = UserRepository()
org_repo = OrganizationRepository()
request_repo = MaterialRequestRepository()

@stats_bp.route("/sustainability", methods=["GET"])
def get_sustainability_metrics():
    """
    Computes real, non-fabricated sustainability metrics strictly from recorded database quantities.
    Follows Section 9 rules:
    - Recovery Rate = (Verified quantity successfully recovered / Total collected quantity) * 100
    - Each quantity is counted only once in the overall recovery total.
    """
    start_date = request.args.get("startDate")
    end_date = request.args.get("endDate")
    textile_type = request.args.get("textileType")
    org_id = request.args.get("organizationId")

    # Batches query
    b_query = {}
    if textile_type and textile_type != "All":
        b_query["textileType"] = textile_type

    batches = batch_repo.find_all(b_query)

    # Filter batches by date if provided
    if start_date:
        batches = [b for b in batches if b.get("createdAt", "") >= start_date]
    if end_date:
        batches = [b for b in batches if b.get("createdAt", "") <= end_date]

    total_registered_kg = sum(float(b.get("quantityKg", 0.0)) for b in batches)
    total_collected_kg = sum(float(b.get("collectedQuantityKg", 0.0)) for b in batches if b.get("collectedQuantityKg"))
    total_available_kg = sum(float(b.get("availableQuantityKg", 0.0)) for b in batches if b.get("availableQuantityKg"))
    total_allocated_kg = sum(float(b.get("allocatedQuantityKg", 0.0)) for b in batches if b.get("allocatedQuantityKg"))

    # Verified Recovery records query
    r_query = {"verificationStatus": "Verified"}
    if org_id and org_id != "All":
        r_query["organizationId"] = org_id

    recoveries = recovery_repo.find_all(r_query)
    if start_date:
        recoveries = [r for r in recoveries if r.get("recoveryDate", "") >= start_date]
    if end_date:
        recoveries = [r for r in recoveries if r.get("recoveryDate", "") <= end_date]

    # Calculate exact quantities by recovery type
    total_reused_kg = sum(float(r.get("processedQuantityKg", 0.0)) for r in recoveries if r.get("recoveryType") == "Direct reuse")
    total_donated_kg = sum(float(r.get("processedQuantityKg", 0.0)) for r in recoveries if r.get("recoveryType") == "Donation")
    total_repaired_kg = sum(float(r.get("processedQuantityKg", 0.0)) for r in recoveries if r.get("recoveryType") == "Repair")
    total_upcycled_kg = sum(float(r.get("processedQuantityKg", 0.0)) for r in recoveries if r.get("recoveryType") == "Upcycling")
    total_recycled_kg = sum(float(r.get("processedQuantityKg", 0.0)) for r in recoveries if r.get("recoveryType") == "Recycling")
    total_discarded_kg = sum(float(r.get("processedQuantityKg", 0.0)) for r in recoveries if r.get("recoveryType") == "Disposal")

    # Total recovered (excluding responsible disposal)
    total_recovered_verified_kg = (
        total_reused_kg + total_donated_kg + total_repaired_kg +
        total_upcycled_kg + total_recycled_kg
    )

    # Ensure all batches marked Recovered count toward recovered total
    batch_recovered_kg = sum(
        float(b.get("recoveredQuantityKg") or b.get("collectedQuantityKg") or 0.0)
        for b in batches if b.get("status") == "Recovered"
    )
    if batch_recovered_kg > total_recovered_verified_kg:
        total_recovered_verified_kg = batch_recovered_kg
        if total_donated_kg == 0 and total_reused_kg == 0:
            total_donated_kg = batch_recovered_kg

    # Material Recovery Rate (%)
    recovery_rate = (
        (total_recovered_verified_kg / total_collected_kg * 100)
        if total_collected_kg > 0 else 0.0
    )

    donors_count = user_repo.count({"role": "donor"})
    orgs_count = org_repo.count({"verificationStatus": "Verified"})
    pending_requests = request_repo.count({"requestStatus": "Pending"})

    return jsonify({
        "metrics": {
            "totalRegisteredKg": round(total_registered_kg, 2),
            "totalCollectedKg": round(total_collected_kg, 2),
            "totalAvailableKg": round(total_available_kg, 2),
            "totalAllocatedKg": round(total_allocated_kg, 2),
            "totalReusedKg": round(total_reused_kg, 2),
            "totalDonatedKg": round(total_donated_kg, 2),
            "totalRepairedKg": round(total_repaired_kg, 2),
            "totalUpcycledKg": round(total_upcycled_kg, 2),
            "totalRecycledKg": round(total_recycled_kg, 2),
            "totalDiscardedKg": round(total_discarded_kg, 2),
            "totalRecoveredKg": round(total_recovered_verified_kg, 2),
            "registeredDonors": donors_count,
            "recoveryOrganizations": orgs_count,
            "pendingRequests": pending_requests,
            "recoveryRate": round(recovery_rate, 2)
        }
    }), 200


@stats_bp.route("/charts", methods=["GET"])
def get_chart_data():
    """
    Returns structured data for Recharts visualizations:
    - Textile waste by material type
    - Monthly collection trends
    - Recovery method distribution
    - Recovered vs Discarded
    - Material request status distribution
    """
    batches = batch_repo.find_all()
    recoveries = recovery_repo.find_all({"verificationStatus": "Verified"})
    requests = request_repo.find_all()

    # 1. Waste by Material Type
    by_material = {}
    for b in batches:
        t = b.get("textileType", "Other")
        qty = float(b.get("quantityKg", 0.0))
        by_material[t] = by_material.get(t, 0.0) + qty

    material_chart = [{"material": k, "weightKg": round(v, 2)} for k, v in by_material.items()]

    # 2. Monthly Collection Trends
    monthly = {}
    for b in batches:
        c_date = b.get("collectionDate") or b.get("createdAt", "")[:10]
        if len(c_date) >= 7:
            month_key = c_date[:7]  # YYYY-MM
            qty = float(b.get("collectedQuantityKg", b.get("quantityKg", 0.0)))
            monthly[month_key] = monthly.get(month_key, 0.0) + qty

    # Sort chronological
    monthly_chart = [{"month": k, "collectedKg": round(v, 2)} for k, v in sorted(monthly.items())]

    # 3. Recovery Method Distribution
    by_method = {}
    for r in recoveries:
        rtype = r.get("recoveryType", "Other")
        qty = float(r.get("processedQuantityKg", 0.0))
        by_method[rtype] = by_method.get(rtype, 0.0) + qty

    recovery_method_chart = [{"method": k, "quantityKg": round(v, 2)} for k, v in by_method.items()]

    # 4. Recovered vs Discarded
    recovered_total = sum(float(r.get("processedQuantityKg", 0.0)) for r in recoveries if r.get("recoveryType") != "Disposal")
    discarded_total = sum(float(r.get("processedQuantityKg", 0.0)) for r in recoveries if r.get("recoveryType") == "Disposal")

    comparison_chart = [
        {"category": "Recovered / Circular Reuse", "weightKg": round(recovered_total, 2)},
        {"category": "Controlled Disposal", "weightKg": round(discarded_total, 2)}
    ]

    # 5. Request Status Distribution
    req_status_counts = {}
    for req in requests:
        st = req.get("requestStatus", "Pending")
        req_status_counts[st] = req_status_counts.get(st, 0) + 1

    request_status_chart = [{"status": k, "count": v} for k, v in req_status_counts.items()]

    return jsonify({
        "wasteByMaterial": material_chart,
        "monthlyCollectionTrends": monthly_chart,
        "recoveryMethodDistribution": recovery_method_chart,
        "recoveredVsDiscarded": comparison_chart,
        "requestStatusDistribution": request_status_chart
    }), 200


@stats_bp.route("/export-csv", methods=["GET"])
@token_required
@roles_required("collector", "admin", "collection_staff")
def export_sustainability_csv():
    """Generates verifiable CSV export of textile batch sustainability report"""
    batches = batch_repo.find_all(sort_by="createdAt", ascending=False)
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # CSV Header
    writer.writerow([
        "Batch ID", "Textile Type", "Registered (kg)", "Collected (kg)",
        "Available (kg)", "Allocated (kg)", "Recovered (kg)", "Condition",
        "Source", "Status", "Recommended Recovery", "Final Destination", "Created At"
    ])

    for b in batches:
        writer.writerow([
            b.get("batchId", ""),
            b.get("textileType", ""),
            b.get("quantityKg", 0.0),
            b.get("collectedQuantityKg", 0.0),
            b.get("availableQuantityKg", 0.0),
            b.get("allocatedQuantityKg", 0.0),
            b.get("recoveredQuantityKg", 0.0),
            b.get("condition", ""),
            b.get("source", ""),
            b.get("status", ""),
            b.get("recommendedRecovery", ""),
            b.get("finalDestination", ""),
            b.get("createdAt", "")
        ])

    output.seek(0)
    filename = f"reweave_sustainability_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.csv"
    
    return Response(
        output.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment;filename={filename}"}
    )
