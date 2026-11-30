import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { batchApi } from '../../api';
import Timeline from '../../components/Timeline';
import StatusBadge from '../../components/StatusBadge';
import {
  Package,
  Calendar,
  MapPin,
  ClipboardCheck,
  Building2,
  TrendingUp,
  ArrowLeft,
  Clock,
  Sparkles
} from 'lucide-react';

export default function TrackDonationPage({ batchId, setActivePage }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(batchId || '');

  useEffect(() => {
    async function loadBatch() {
      if (!selectedId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await batchApi.getBatchDetails(selectedId);
        setData(res);
      } catch (err) {
        console.error("Failed to fetch batch tracking:", err);
      } finally {
        setLoading(false);
      }
    }
    loadBatch();
  }, [selectedId]);

  const { isCollector } = useAuth();
  const batch = data?.batch;
  const timeline = data?.timeline || [];
  const recoveries = data?.recoveryRecords || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActivePage(isCollector ? 'inventory' : 'my-donations')}
          className="text-xs font-bold text-forest-800 hover:underline flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> {isCollector ? 'Back to Recovered Materials' : 'Back to My Donations'}
        </button>
        {batch && <StatusBadge status={batch.status} />}
      </div>

      {!selectedId ? (
        <div className="bg-white p-8 rounded-2xl border border-sage-200 text-center text-xs text-sage-700">
          No batch selected for tracking. Please select a batch from My Donations.
        </div>
      ) : loading ? (
        <div className="bg-white p-8 rounded-2xl border border-sage-200 text-center text-xs text-sage-700">
          Loading batch lifecycle details...
        </div>
      ) : !batch ? (
        <div className="bg-white p-8 rounded-2xl border border-sage-200 text-center text-xs text-red-600">
          Batch not found or unauthorized.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sage-100">
              <div>
                <span className="text-xs font-bold text-forest-800 uppercase tracking-wider">Lifecycle Tracking</span>
                <h1 className="text-2xl font-extrabold text-charcoal font-mono mt-0.5">{batch.batchId}</h1>
                <p className="text-xs text-sage-600">
                  {batch.quantityKg} kg of {batch.textileType} ({batch.condition}) from {batch.source}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-sage-500">Registered on:</span>
                <div className="text-xs font-semibold text-charcoal">
                  {new Date(batch.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            {/* Visual Lifecycle Progress Bar */}
            <div className="mt-6">
              <Timeline currentStatus={batch.status} />
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Collection & Verification Info */}
            <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-charcoal flex items-center gap-2">
                <MapPin className="w-4 h-4 text-forest-800" /> Collection Logistics
              </h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-sage-50">
                  <span className="text-sage-600">Collection Date:</span>
                  <span className="font-semibold text-charcoal">{batch.collectionDate}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-sage-50">
                  <span className="text-sage-600">Pickup Address:</span>
                  <span className="font-semibold text-charcoal text-right max-w-xs">{batch.collectionAddress}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-sage-50">
                  <span className="text-sage-600">Originally Registered:</span>
                  <span className="font-semibold text-charcoal">{batch.quantityKg} kg</span>
                </div>
                <div className="flex justify-between py-1 border-b border-sage-50">
                  <span className="text-sage-600">Verified Collected:</span>
                  <span className="font-bold text-forest-800">
                    {batch.collectedQuantityKg ? `${batch.collectedQuantityKg} kg` : 'Pending pickup'}
                  </span>
                </div>
                {batch.inspectionNotes && (
                  <div className="pt-2 text-sage-700 italic">
                    Staff Notes: "{batch.inspectionNotes}"
                  </div>
                )}
              </div>
            </div>

            {/* Recovery Outcome */}
            <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-charcoal flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-forest-800" /> Recovery Outcome
              </h2>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-sage-50">
                  <span className="text-sage-600">Recovery Status:</span>
                  <span className="font-bold text-forest-800">
                    {batch.status === 'Recovered'
                      ? 'Recovered (Diverted from Landfill)'
                      : batch.status === 'Booked'
                      ? 'Booked (Pickup Scheduled)'
                      : 'Available (Registered by Donor)'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-sage-50">
                  <span className="text-sage-600">Verified Recovered:</span>
                  <span className="font-bold text-emerald-800">
                    {batch.recoveredQuantityKg || batch.collectedQuantityKg || 0} kg
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-sage-50">
                  <span className="text-sage-600">Recovery Pathway:</span>
                  <span className="font-bold text-purple-700">
                    {batch.recommendedRecovery || 'Donation / Direct Reuse'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-sage-50">
                  <span className="text-sage-600">Beneficiary / Destination:</span>
                  <span className="font-semibold text-charcoal text-right max-w-xs">
                    {batch.finalDestination || 'Community Reuse & Distribution Hub'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Timestamped Audit History */}
          <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-charcoal flex items-center gap-2">
              <Clock className="w-4 h-4 text-forest-800" /> Timestamped Status History (Audit Trail)
            </h2>

            {timeline.length === 0 ? (
              <p className="text-xs text-sage-600">No history events logged yet.</p>
            ) : (
              <div className="space-y-3">
                {timeline.map((entry, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-xs p-3 rounded-xl bg-warmbg border border-sage-100">
                    <div className="w-2 h-2 rounded-full bg-forest-800 mt-1.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between font-bold text-charcoal">
                        <span>{entry.eventType?.replace('_', ' ')}</span>
                        <span className="text-[10px] text-sage-500 font-normal">
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="mt-0.5 text-sage-700">
                        {entry.previousStatus && <span className="line-through mr-1">{entry.previousStatus}</span>}
                        {entry.newStatus && <span className="font-semibold text-forest-900">→ {entry.newStatus}</span>}
                        {entry.notes && <span className="text-gray-500 ml-2">({entry.notes})</span>}
                      </div>
                      <span className="text-[10px] text-sage-500 block mt-1">Logged by: {entry.changedBy}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
