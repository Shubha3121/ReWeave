import React, { useEffect, useState } from 'react';
import { recoveryApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { FileCheck2, CheckCircle2, XCircle } from 'lucide-react';

export default function RecoveryVerificationPage() {
  const { addToast } = useNotification();
  const [recoveries, setRecoveries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRecoveries = async () => {
    try {
      const res = await recoveryApi.getAllRecoveries();
      setRecoveries(res.recoveries || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecoveries();
  }, []);

  const handleVerify = async (recoveryId, action) => {
    try {
      await recoveryApi.verifyRecovery(recoveryId, action, 'Administrator audit verified');
      addToast(`Recovery record ${action === 'verify' ? 'verified' : 'rejected'}`, 'success');
      fetchRecoveries();
    } catch (err) {
      addToast(err.message || 'Verification action failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal">Recovery Records Verification</h1>
        <p className="text-xs text-sage-700">Audit organization processing reports, verify diverted quantities, and update final recovery totals</p>
      </div>

      <div className="bg-white rounded-2xl border border-sage-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-sage-600">Loading recovery records...</div>
        ) : recoveries.length === 0 ? (
          <div className="p-8">
            <EmptyState title="No recovery records to audit" message="Organizations have not logged any recovery activities yet." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-200 bg-warmbg text-sage-800 uppercase text-[10px] font-bold">
                  <th className="p-3.5">Recovery ID</th>
                  <th className="p-3.5">Batch ID</th>
                  <th className="p-3.5">Method</th>
                  <th className="p-3.5">Processed (kg)</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5">Final Destination / Beneficiary</th>
                  <th className="p-3.5">Verification</th>
                  <th className="p-3.5 text-right">Audit Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {recoveries.map((rec) => (
                  <tr key={rec.recoveryId} className="hover:bg-warmbg/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-forest-900">{rec.recoveryId}</td>
                    <td className="p-3.5 font-mono text-sage-800">{rec.batchId}</td>
                    <td className="p-3.5 font-semibold text-charcoal">{rec.recoveryType}</td>
                    <td className="p-3.5 font-bold text-forest-800">{rec.processedQuantityKg} kg</td>
                    <td className="p-3.5 text-sage-700">{rec.recoveryDate}</td>
                    <td className="p-3.5 text-sage-800 max-w-xs truncate" title={rec.finalDestination}>
                      {rec.finalDestination}
                    </td>
                    <td className="p-3.5"><StatusBadge status={rec.verificationStatus} size="sm" /></td>
                    <td className="p-3.5 text-right">
                      {rec.verificationStatus === 'Pending' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleVerify(rec.recoveryId, 'verify')}
                            className="px-2.5 py-1 rounded bg-forest-800 hover:bg-forest-900 text-white font-bold text-[11px] shadow-sm flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                          </button>
                          <button
                            onClick={() => handleVerify(rec.recoveryId, 'reject')}
                            className="px-2.5 py-1 rounded bg-red-100 hover:bg-red-200 text-red-800 font-bold text-[11px]"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-sage-600 font-medium">Audited</span>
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
