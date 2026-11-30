import React, { useEffect, useState } from 'react';
import { authApi } from '../../api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { MapPin, ClipboardCheck, CheckCircle2, TrendingUp, ArrowRight } from 'lucide-react';

export default function StaffDashboard({ setActivePage, onSelectBatch }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await authApi.getDashboard();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const summary = data?.summary || {};

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Field Operations</span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal mt-1">Collection &amp; Logistics Hub</h1>
          <p className="mt-1 text-xs md:text-sm text-sage-800 max-w-xl">
            Verify actual collected weights, inspect physical condition, and classify batches into suitable recovery categories.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActivePage('pending-collections')}
            className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <MapPin className="w-4 h-4" /> Pickups Queue
          </button>
          <button
            onClick={() => setActivePage('inspect-classify')}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-sage-50 text-charcoal font-bold text-xs border border-sage-300 shadow-sm transition-all flex items-center gap-2"
          >
            <ClipboardCheck className="w-4 h-4" /> Inspection Bench
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          title="Pending Pickups"
          value={loading ? '...' : summary.pendingPickupCount || 0}
          icon={MapPin}
          color="amber"
          subtitle="Scheduled for physical pickup"
        />
        <StatCard
          title="Awaiting Inspection"
          value={loading ? '...' : summary.pendingInspectionCount || 0}
          icon={ClipboardCheck}
          color="blue"
          subtitle="Collected, pending classification"
        />
        <StatCard
          title="Completed Collections"
          value={loading ? '...' : summary.completedCollectionCount || 0}
          icon={CheckCircle2}
          color="forest"
          subtitle="Classified &amp; processed"
        />
        <StatCard
          title="Total Weight Handled"
          value={loading ? '...' : summary.totalHandledKg || 0}
          unit="kg"
          icon={TrendingUp}
          color="emerald"
          subtitle="Physically verified volume"
        />
      </div>

      {/* Urgent Pickups Queue */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-charcoal">Scheduled Pickups</h2>
            <p className="text-xs text-sage-600">Pending batches awaiting on-site physical collection</p>
          </div>
          <button
            onClick={() => setActivePage('pending-collections')}
            className="text-xs font-bold text-forest-800 hover:underline flex items-center gap-1"
          >
            View All Pickups <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {data?.urgentPickups?.length === 0 ? (
          <div className="text-center py-8 text-xs text-sage-600">
            No pending pickups at this time.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-100 text-sage-600 uppercase text-[10px] font-bold">
                  <th className="py-2.5">Batch ID</th>
                  <th className="py-2.5">Donor</th>
                  <th className="py-2.5">Material</th>
                  <th className="py-2.5">Est. Quantity</th>
                  <th className="py-2.5">Pickup Date</th>
                  <th className="py-2.5">Address</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-50 text-charcoal">
                {data?.urgentPickups?.map((b) => (
                  <tr key={b.batchId} className="hover:bg-warmbg/50 transition-colors">
                    <td className="py-3 font-mono font-bold text-forest-900">{b.batchId}</td>
                    <td className="py-3 font-medium">{b.donorName}</td>
                    <td className="py-3">{b.textileType}</td>
                    <td className="py-3 font-semibold">{b.quantityKg} kg</td>
                    <td className="py-3 text-sage-700">{b.collectionDate}</td>
                    <td className="py-3 text-sage-800 max-w-xs truncate">{b.collectionAddress}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          if (onSelectBatch) onSelectBatch(b.batchId);
                          setActivePage('pending-collections');
                        }}
                        className="px-3 py-1 rounded-lg bg-forest-800 text-white font-bold text-xs hover:bg-forest-900"
                      >
                        Verify Weight
                      </button>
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
