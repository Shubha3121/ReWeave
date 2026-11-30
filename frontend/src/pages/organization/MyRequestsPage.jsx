import React, { useEffect, useState } from 'react';
import { requestApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { Inbox, XCircle } from 'lucide-react';

export default function MyRequestsPage() {
  const { addToast } = useNotification();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await requestApi.getMyRequests();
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

  const handleCancelRequest = async (requestId) => {
    try {
      await requestApi.cancelRequest(requestId);
      addToast('Request cancelled successfully', 'info');
      fetchRequests();
    } catch (err) {
      addToast(err.message || 'Failed to cancel', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal">My Material Requests</h1>
        <p className="text-xs text-sage-700">Track approval status for materials requested from inventory</p>
      </div>

      <div className="bg-white rounded-2xl border border-sage-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-sage-600">Loading requests...</div>
        ) : requests.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No material requests submitted"
              message="Browse the inventory to request available batches."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-200 bg-warmbg text-sage-800 uppercase text-[10px] font-bold">
                  <th className="p-3.5">Request ID</th>
                  <th className="p-3.5">Batch ID</th>
                  <th className="p-3.5">Material</th>
                  <th className="p-3.5">Requested / Allocated</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Intended Purpose</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {requests.map((r) => (
                  <tr key={r.requestId} className="hover:bg-warmbg/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-forest-900">{r.requestId}</td>
                    <td className="p-3.5 font-mono text-sage-800">{r.batchId}</td>
                    <td className="p-3.5 font-semibold">{r.textileType}</td>
                    <td className="p-3.5">
                      <span className="font-bold">{r.requestedQuantityKg} kg</span>
                      {r.allocatedQuantityKg > 0 && (
                        <span className="text-forest-800 font-bold ml-1">({r.allocatedQuantityKg} kg approved)</span>
                      )}
                    </td>
                    <td className="p-3.5 text-sage-700">{new Date(r.requestDate).toLocaleDateString()}</td>
                    <td className="p-3.5"><StatusBadge status={r.requestStatus} size="sm" /></td>
                    <td className="p-3.5 text-sage-800 max-w-xs truncate" title={r.intendedPurpose}>
                      {r.intendedPurpose}
                    </td>
                    <td className="p-3.5 text-right">
                      {r.requestStatus === 'Pending' && (
                        <button
                          onClick={() => handleCancelRequest(r.requestId)}
                          className="text-xs text-red-600 font-semibold hover:underline flex items-center gap-1 ml-auto"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Cancel
                        </button>
                      )}
                    </td>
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
