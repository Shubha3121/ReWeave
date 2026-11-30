import React, { useEffect, useState } from 'react';
import { batchApi, recoveryApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import { FolderSync, CheckCircle2, History, AlertCircle, Building2 } from 'lucide-react';

export default function CollectorRecoveryPage({ preselectedBatchId }) {
  const { addToast } = useNotification();
  const [batches, setBatches] = useState([]);
  const [recoveries, setRecoveries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [selectedBatchId, setSelectedBatchId] = useState(preselectedBatchId || '');
  const [recoveryType, setRecoveryType] = useState('Donation');
  const [processedQty, setProcessedQty] = useState('');
  const [destination, setDestination] = useState('');
  const [recoveryDate, setRecoveryDate] = useState(new Date().toISOString().slice(0, 10));
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadAll = async () => {
    try {
      const [batchRes, recRes] = await Promise.all([
        batchApi.getAllBatches(),
        recoveryApi.getAllRecoveries(),
      ]);

      // Batches that are available for recovery
      const available = (batchRes.batches || []).filter((b) =>
        ['Classified', 'Available', 'Partially Allocated', 'Recovery in Progress'].includes(b.status)
      );
      setBatches(available);
      setRecoveries(recRes.recoveries || []);

      if (available.length > 0 && !selectedBatchId) {
        setSelectedBatchId(available[0].batchId);
        setProcessedQty(available[0].collectedQuantityKg || available[0].quantityKg);
        setRecoveryType(available[0].recommendedRecovery || 'Donation');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const activeBatch = batches.find((b) => b.batchId === selectedBatchId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const qty = parseFloat(processedQty);
    if (isNaN(qty) || qty <= 0) {
      setError('Please enter a valid positive quantity in kg.');
      return;
    }

    if (!destination || destination.trim().length < 3) {
      setError('Please enter the final beneficiary or destination (min 3 chars).');
      return;
    }

    setSubmitting(true);
    try {
      await batchApi.recoverDirect(selectedBatchId, {
        processedQuantityKg: qty,
        recoveryType,
        finalDestination: destination.trim(),
        recoveryDate,
        additionalRemarks: remarks.trim(),
      });
      addToast(`Recovery logged! ${qty} kg routed to ${destination}.`, 'success');
      setDestination('');
      setRemarks('');
      loadAll();
    } catch (err) {
      setError(err.message || 'Failed to record recovery');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Recovery Form */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Circular Distribution</span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal mt-1">Record Material Recovery</h1>
          <p className="mt-1 text-xs md:text-sm text-sage-800">
            Log the community donation, repair, upcycling studio, or recycling destination to close the circular loop.
          </p>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        {batches.length === 0 ? (
          <div className="mt-6 p-6 rounded-xl bg-warmbg text-center text-xs text-sage-700">
            No classified batches currently waiting for recovery distribution. Pick up and classify batches first.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Select Textile Batch *</label>
              <select
                value={selectedBatchId}
                onChange={(e) => {
                  setSelectedBatchId(e.target.value);
                  const found = batches.find((b) => b.batchId === e.target.value);
                  if (found) {
                    setProcessedQty(found.collectedQuantityKg || found.quantityKg);
                    setRecoveryType(found.recommendedRecovery || 'Donation');
                  }
                }}
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
              >
                {batches.map((b) => (
                  <option key={b.batchId} value={b.batchId}>
                    {b.batchId} - {b.textileType} ({b.collectedQuantityKg || b.quantityKg} kg, {b.condition})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Recovery Pathway *</label>
                <select
                  value={recoveryType}
                  onChange={(e) => setRecoveryType(e.target.value)}
                  className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
                >
                  <option value="Direct reuse">Direct reuse</option>
                  <option value="Donation">Donation</option>
                  <option value="Repair">Repair</option>
                  <option value="Upcycling">Upcycling</option>
                  <option value="Recycling">Recycling</option>
                  <option value="Disposal">Disposal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Recovered Weight (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max={activeBatch?.collectedQuantityKg || 50000}
                  required
                  value={processedQty}
                  onChange={(e) => setProcessedQty(e.target.value)}
                  className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Recovery Date *</label>
                <input
                  type="date"
                  required
                  value={recoveryDate}
                  onChange={(e) => setRecoveryDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">
                Final Beneficiary / Destination *
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Hope Community Shelter - Distributed to 30 families, or EcoLoop Studio - 80 denim tote bags"
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Operational Remarks</label>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Quality inspection notes, partners involved, or sorting details"
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div className="pt-3 border-t border-sage-100 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs md:text-sm shadow-sm transition-all disabled:opacity-50"
              >
                {submitting ? 'Logging...' : 'Confirm Material Recovery'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Recovery History Table */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-charcoal flex items-center gap-2">
          <History className="w-4 h-4 text-forest-800" /> All Logged Recovery Operations
        </h2>

        {recoveries.length === 0 ? (
          <p className="text-xs text-sage-600">No recovery operations recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-200 bg-warmbg text-sage-800 uppercase text-[10px] font-bold">
                  <th className="p-3">Record ID</th>
                  <th className="p-3">Batch ID</th>
                  <th className="p-3">Method</th>
                  <th className="p-3">Processed (kg)</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Final Destination</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {recoveries.map((rec) => (
                  <tr key={rec.recoveryId} className="hover:bg-warmbg/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-forest-900">{rec.recoveryId}</td>
                    <td className="p-3 font-mono text-sage-800">{rec.batchId}</td>
                    <td className="p-3 font-semibold">{rec.recoveryType}</td>
                    <td className="p-3 font-bold text-forest-800">{rec.processedQuantityKg} kg</td>
                    <td className="p-3 text-sage-700">{rec.recoveryDate}</td>
                    <td className="p-3 text-sage-800 max-w-xs truncate">{rec.finalDestination}</td>
                    <td className="p-3"><StatusBadge status={rec.verificationStatus || 'Verified'} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
