import React, { useEffect, useState } from 'react';
import { batchApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { MapPin, Calendar, Scale, CheckCircle2, User, Phone } from 'lucide-react';

export default function PendingCollectionsPage({ setActivePage, onSelectBatch }) {
  const { addToast } = useNotification();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Collect Modal
  const [activeBatch, setActiveBatch] = useState(null);
  const [verifiedWeight, setVerifiedWeight] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPickups = async () => {
    try {
      const res = await batchApi.getAllBatches();
      const pending = (res.batches || []).filter((b) =>
        ['Registered', 'Collection Pending'].includes(b.status)
      );
      setBatches(pending);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  const openCollectModal = (batch) => {
    setActiveBatch(batch);
    setVerifiedWeight(batch.quantityKg);
    setNotes('');
  };

  const handleVerifyCollection = async () => {
    if (!activeBatch) return;
    const weight = parseFloat(verifiedWeight);
    if (isNaN(weight) || weight <= 0) {
      addToast('Please enter a valid positive weight in kg.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await batchApi.collectBatch(activeBatch.batchId, {
        collectedQuantityKg: weight,
        notes: notes.trim(),
      });
      addToast(`Batch ${activeBatch.batchId} collected! Ready for inspection.`, 'success');
      setActiveBatch(null);
      fetchPickups();
    } catch (err) {
      addToast(err.message || 'Verification failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal">Pending Physical Pickups</h1>
        <p className="text-xs text-sage-700">Scheduled textile waste collections awaiting field verification</p>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-2xl border border-sage-200 text-center text-xs text-sage-600">
          Loading scheduled pickups...
        </div>
      ) : batches.length === 0 ? (
        <EmptyState
          title="All Pickups Completed!"
          message="There are currently no textile waste collections pending in the queue."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {batches.map((b) => (
            <div key={b.batchId} className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-sage-100">
                  <span className="font-mono font-bold text-sm text-forest-900">{b.batchId}</span>
                  <StatusBadge status={b.status} size="sm" />
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-sage-600">Textile Type:</span>
                    <span className="font-bold text-charcoal">{b.textileType} ({b.condition})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sage-600">Estimated Quantity:</span>
                    <span className="font-bold text-forest-800">{b.quantityKg} kg</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sage-600">Scheduled Date:</span>
                    <span className="font-semibold text-charcoal flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-sage-500" /> {b.collectionDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sage-600">Donor Name:</span>
                    <span className="font-medium text-charcoal flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-sage-500" /> {b.donorName}
                    </span>
                  </div>
                  <div className="pt-2">
                    <span className="text-sage-600 block mb-0.5">Pickup Location:</span>
                    <p className="font-medium text-charcoal flex items-start gap-1 bg-warmbg p-2 rounded-lg border border-sage-100">
                      <MapPin className="w-4 h-4 text-forest-700 flex-shrink-0 mt-0.5" />
                      {b.collectionAddress}
                    </p>
                  </div>
                  {b.description && (
                    <p className="text-sage-600 italic text-[11px] pt-1">
                      Note: "{b.description}"
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-sage-100 flex items-center justify-between">
                <button
                  onClick={() => {
                    if (onSelectBatch) onSelectBatch(b.batchId);
                    setActivePage('track-donation');
                  }}
                  className="text-xs font-semibold text-sage-700 hover:underline"
                >
                  View Details
                </button>
                <button
                  onClick={() => openCollectModal(b)}
                  className="px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors"
                >
                  <Scale className="w-3.5 h-3.5" /> Verify &amp; Collect
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Collect & Verify Weight Modal */}
      <Modal
        isOpen={!!activeBatch}
        onClose={() => setActiveBatch(null)}
        title={`Verify Physical Collection: ${activeBatch?.batchId}`}
      >
        <div className="space-y-4">
          <div className="p-3 bg-warmbg rounded-xl text-xs space-y-1">
            <div><span className="text-sage-600">Material:</span> <span className="font-bold">{activeBatch?.textileType}</span></div>
            <div><span className="text-sage-600">Donor Estimated:</span> <span className="font-bold">{activeBatch?.quantityKg} kg</span></div>
            <div><span className="text-sage-600">Address:</span> <span>{activeBatch?.collectionAddress}</span></div>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">
              Actual Collected Weight (kg) *
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              required
              value={verifiedWeight}
              onChange={(e) => setVerifiedWeight(e.target.value)}
              placeholder="e.g. 20.0"
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
            <span className="text-[11px] text-sage-600 mt-1 block">
              Enter the exact physical measurement recorded on your field scale.
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Inspection &amp; Pickup Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Weighed on portable scale; clean packing, no moisture."
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-sage-100">
            <button
              onClick={() => setActiveBatch(null)}
              className="px-4 py-2 text-xs font-semibold text-sage-700 hover:underline"
            >
              Cancel
            </button>
            <button
              onClick={handleVerifyCollection}
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
            >
              {submitting ? 'Confirming...' : 'Confirm Collection'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
