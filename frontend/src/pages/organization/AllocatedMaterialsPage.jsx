import React, { useEffect, useState } from 'react';
import { requestApi } from '../../api';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { Layers, FolderSync, Calendar } from 'lucide-react';

export default function AllocatedMaterialsPage({ setActivePage, onSelectRequestForRecovery }) {
  const [allocated, setAllocated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAllocated() {
      try {
        const res = await requestApi.getAllocated();
        setAllocated(res.allocated || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAllocated();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal">Allocated Material Stock</h1>
        <p className="text-xs text-sage-700">Approved materials allocated to your organization ready for recovery</p>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-2xl border border-sage-200 text-center text-xs text-sage-600">
          Loading allocated materials...
        </div>
      ) : allocated.length === 0 ? (
        <EmptyState
          title="No allocated materials yet"
          message="Once administrators approve your material requests, they will appear here ready for recovery."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allocated.map((item) => (
            <div key={item.requestId} className="bg-white rounded-2xl border border-sage-200 shadow-sm p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-sage-100">
                  <span className="font-mono font-bold text-sm text-forest-900">{item.batchId}</span>
                  <StatusBadge status={item.requestStatus} size="sm" />
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-sage-600">Textile Type:</span>
                    <span className="font-bold text-charcoal">{item.textileType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage-600">Allocated Volume:</span>
                    <span className="font-extrabold text-forest-800 text-sm">{item.allocatedQuantityKg} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage-600">Approval Date:</span>
                    <span className="text-charcoal flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-sage-500" />
                      {new Date(item.reviewedAt || item.requestDate).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sage-700 bg-warmbg p-2 rounded-lg border border-sage-100 text-[11px] mt-2">
                    Purpose: {item.intendedPurpose}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  if (onSelectRequestForRecovery) onSelectRequestForRecovery(item);
                  setActivePage('record-recovery');
                }}
                className="w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors"
              >
                <FolderSync className="w-4 h-4" /> Record Recovery Activity
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
