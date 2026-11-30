import React, { useEffect, useState } from 'react';
import { requestApi, recoveryApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import { FolderSync, CheckCircle2, AlertCircle, History, Building2 } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';

export default function RecordRecoveryPage({ preselectedRequest, setActivePage }) {
  const { addToast } = useNotification();
  const [allocatedList, setAllocatedList] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [selectedReqId, setSelectedReqId] = useState(preselectedRequest?.requestId || '');
  const [recoveryType, setRecoveryType] = useState('Donation');
  const [processedQty, setProcessedQty] = useState('');
  const [recoveryDate, setRecoveryDate] = useState(new Date().toISOString().slice(0, 10));
  const [destination, setDestination] = useState('');
  const [remarks, setRemarks] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const recoveryTypes = [
    'Direct reuse', 'Repair', 'Donation', 'Upcycling', 'Recycling', 'Disposal'
  ];

  const loadData = async () => {
    try {
      const [allocRes, histRes] = await Promise.all([
        requestApi.getAllocated(),
        recoveryApi.getMyHistory(),
      ]);
      setAllocatedList(allocRes.allocated || []);
      setHistory(histRes.recoveries || []);

      if (allocRes.allocated?.length > 0 && !selectedReqId) {
        setSelectedReqId(allocRes.allocated[0].requestId);
        setProcessedQty(allocRes.allocated[0].allocatedQuantityKg);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const currentReq = allocatedList.find((r) => r.requestId === selectedReqId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const qty = parseFloat(processedQty);
    if (isNaN(qty) || qty <= 0) {
      setError('Please enter a valid positive processed quantity in kg.');
      return;
    }

    if (currentReq && qty > currentReq.allocatedQuantityKg) {
      setError(`Processed quantity (${qty} kg) cannot exceed allocated quantity (${currentReq.allocatedQuantityKg} kg).`);
      return;
    }

    if (!destination || destination.trim().length < 3) {
      setError('Please provide the final destination or beneficiary (min 3 chars).');
      return;
    }

    setSubmitting(true);
    try {
      await recoveryApi.recordActivity({
        requestId: currentReq?.requestId,
        batchId: currentReq?.batchId,
        recoveryType,
        processedQuantityKg: qty,
        recoveryDate,
        finalDestination: destination.trim(),
        additionalRemarks: remarks.trim(),
      });
      addToast('Recovery activity logged! Awaiting admin verification.', 'success');
      setDestination('');
      setRemarks('');
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to record recovery.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Form Container */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Circular Verification</span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal mt-1">Record Recovery Activity</h1>
          <p className="mt-1 text-xs md:text-sm text-sage-800">
            Submit final processing metrics to account for allocated textile volumes and verify diversion from landfill.
          </p>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        {allocatedList.length === 0 ? (
          <div className="mt-6 p-6 rounded-xl bg-warmbg text-center text-xs text-sage-700">
            You do not currently have any approved allocated material batches. Browse the inventory and request materials first.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Select Allocated Batch *</label>
              <select
                value={selectedReqId}
                onChange={(e) => {
                  setSelectedReqId(e.target.value);
                  const found = allocatedList.find((r) => r.requestId === e.target.value);
                  if (found) setProcessedQty(found.allocatedQuantityKg);
                }}
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
              >
                {allocatedList.map((r) => (
                  <option key={r.requestId} value={r.requestId}>
                    {r.batchId} - {r.textileType} ({r.allocatedQuantityKg} kg allocated)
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
                  {recoveryTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Processed Quantity (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max={currentReq?.allocatedQuantityKg || 50000}
                  required
                  value={processedQty}
                  onChange={(e) => setProcessedQty(e.target.value)}
                  className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Processing Date *</label>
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
              <label className="block text-xs font-bold text-charcoal mb-1">Final Destination / Beneficiary *</label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Distributed to 40 families at Hope Center, or converted into 85 denim bags"
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Additional Remarks</label>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Processing details, quality observations, or waste reduction notes"
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div className="pt-3 border-t border-sage-100 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs md:text-sm shadow-sm transition-all disabled:opacity-50"
              >
                {submitting ? 'Recording...' : 'Log Recovery Activity'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Recovery History Table */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-charcoal flex items-center gap-2">
          <History className="w-4 h-4 text-forest-800" /> Recorded Recovery Operations History
        </h2>

        {history.length === 0 ? (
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
                  <th className="p-3">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {history.map((rec) => (
                  <tr key={rec.recoveryId} className="hover:bg-warmbg/40 transition-colors">
                    <td className="p-3 font-mono font-bold text-forest-900">{rec.recoveryId}</td>
                    <td className="p-3 font-mono text-sage-800">{rec.batchId}</td>
                    <td className="p-3 font-semibold">{rec.recoveryType}</td>
                    <td className="p-3 font-bold text-forest-800">{rec.processedQuantityKg} kg</td>
                    <td className="p-3 text-sage-700">{rec.recoveryDate}</td>
                    <td className="p-3 text-sage-800 max-w-xs truncate">{rec.finalDestination}</td>
                    <td className="p-3"><StatusBadge status={rec.verificationStatus} size="sm" /></td>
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
