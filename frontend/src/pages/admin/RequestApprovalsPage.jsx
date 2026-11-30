import React, { useEffect, useState } from 'react';
import { requestApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { Inbox, CheckCircle2, XCircle, AlertCircle, Layers } from 'lucide-react';

export default function RequestApprovalsPage() {
  const { addToast } = useNotification();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Approval Modal
  const [activeReq, setActiveReq] = useState(null);
  const [allocatedQty, setAllocatedQty] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Reject Modal
  const [rejectingReq, setRejectingReq] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchRequests = async () => {
    try {
      const res = await requestApi.getAllRequests();
      setRequests(res.requests || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const openApproveModal = (req) => {
    setActiveReq(req);
    setAllocatedQty(req.requestedQuantityKg);
    setAdminNotes('');
    setError('');
  };

  const handleApproveSubmit = async () => {
    if (!activeReq) return;
    const qty = parseFloat(allocatedQty);
    if (isNaN(qty) || qty <= 0 || qty > activeReq.requestedQuantityKg) {
      setError('Allocated quantity must be positive and cannot exceed requested quantity.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await requestApi.approveRequest(activeReq.requestId, {
        allocatedQuantityKg: qty,
        adminNotes: adminNotes.trim(),
      });
      addToast(`Request ${activeReq.requestId} approved and ${qty} kg allocated atomically!`, 'success');
      setActiveReq(null);
      fetchRequests();
    } catch (err) {
      setError(err.message || 'Allocation failed. Insufficient inventory in batch.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectingReq) return;
    try {
      await requestApi.rejectRequest(rejectingReq.requestId, rejectReason.trim());
      addToast(`Request ${rejectingReq.requestId} rejected`, 'info');
      setRejectingReq(null);
      fetchRequests();
    } catch (err) {
      addToast(err.message || 'Action failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal">Material Request Approvals</h1>
        <p className="text-xs text-sage-700">Review organization requests, atomically allocate inventory batches, and prevent double-counting</p>
      </div>

      <div className="bg-white rounded-2xl border border-sage-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-sage-600">Loading requests...</div>
        ) : requests.length === 0 ? (
          <div className="p-8">
            <EmptyState title="No requests in queue" message="No organizations have submitted material requests yet." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-200 bg-warmbg text-sage-800 uppercase text-[10px] font-bold">
                  <th className="p-3.5">Request ID</th>
                  <th className="p-3.5">Organization</th>
                  <th className="p-3.5">Batch ID</th>
                  <th className="p-3.5">Material</th>
                  <th className="p-3.5">Requested Qty</th>
                  <th className="p-3.5">Allocated Qty</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Intended Purpose</th>
                  <th className="p-3.5 text-right">Approval Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {requests.map((r) => (
                  <tr key={r.requestId} className="hover:bg-warmbg/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-forest-900">{r.requestId}</td>
                    <td className="p-3.5 font-bold text-charcoal">{r.organizationName}</td>
                    <td className="p-3.5 font-mono text-sage-800">{r.batchId}</td>
                    <td className="p-3.5 font-semibold">{r.textileType}</td>
                    <td className="p-3.5 font-bold">{r.requestedQuantityKg} kg</td>
                    <td className="p-3.5 font-bold text-forest-800">
                      {r.allocatedQuantityKg ? `${r.allocatedQuantityKg} kg` : '-'}
                    </td>
                    <td className="p-3.5"><StatusBadge status={r.requestStatus} size="sm" /></td>
                    <td className="p-3.5 text-sage-800 max-w-xs truncate" title={r.intendedPurpose}>
                      {r.intendedPurpose}
                    </td>
                    <td className="p-3.5 text-right">
                      {r.requestStatus === 'Pending' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openApproveModal(r)}
                            className="px-2.5 py-1 rounded bg-forest-800 hover:bg-forest-900 text-white font-bold text-[11px] shadow-sm flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => { setRejectingReq(r); setRejectReason(''); }}
                            className="px-2.5 py-1 rounded bg-red-100 hover:bg-red-200 text-red-800 font-bold text-[11px]"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-sage-600 font-medium">{r.requestStatus}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approve Modal */}
      <Modal
        isOpen={!!activeReq}
        onClose={() => setActiveReq(null)}
        title={`Approve Request: ${activeReq?.requestId}`}
      >
        <div className="space-y-4">
          <div className="p-3 bg-warmbg rounded-xl text-xs space-y-1">
            <div><span className="text-sage-600">Organization:</span> <span className="font-bold">{activeReq?.organizationName}</span></div>
            <div><span className="text-sage-600">Batch ID:</span> <span className="font-mono font-bold">{activeReq?.batchId}</span></div>
            <div><span className="text-sage-600">Requested Volume:</span> <span className="font-bold text-forest-800">{activeReq?.requestedQuantityKg} kg</span></div>
            <div><span className="text-sage-600">Intended Purpose:</span> <span className="italic">{activeReq?.intendedPurpose}</span></div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">
              Quantity to Allocate (kg) *
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max={activeReq?.requestedQuantityKg || 50000}
              required
              value={allocatedQty}
              onChange={(e) => setAllocatedQty(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
            <span className="text-[11px] text-sage-600 mt-1 block">
              Approving automatically deducts this quantity from batch inventory using atomic database updates.
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Administrative Notes</label>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="e.g. Approved for circular reuse project. Batch reserved."
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-sage-100">
            <button
              onClick={() => setActiveReq(null)}
              className="px-4 py-2 text-xs font-semibold text-sage-700 hover:underline"
            >
              Cancel
            </button>
            <button
              onClick={handleApproveSubmit}
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
            >
              {submitting ? 'Allocating...' : 'Confirm Approval & Allocation'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={!!rejectingReq}
        onClose={() => setRejectingReq(null)}
        title="Decline Material Request"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-sage-800">
            Provide a clear rationale for declining request <span className="font-mono font-bold">{rejectingReq?.requestId}</span>:
          </p>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Material reserved for higher priority community relief."
            className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-sage-100">
            <button
              onClick={() => setRejectingReq(null)}
              className="px-4 py-2 text-xs font-semibold text-sage-700 hover:underline"
            >
              Cancel
            </button>
            <button
              onClick={handleRejectSubmit}
              className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm"
            >
              Confirm Rejection
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
