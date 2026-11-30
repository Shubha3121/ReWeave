import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { Package, TrendingUp, Compass, PlusCircle, ArrowRight, Clock, CheckCircle2 } from 'lucide-react';

export default function DonorDashboard({ setActivePage, onSelectBatch }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await authApi.getDashboard();
        setData(res);
      } catch (err) {
        console.error("Failed to load donor dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const summary = data?.summary || {};

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Donor Workspace</span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal mt-1">Hello, {user?.name}!</h1>
          <p className="mt-1 text-xs md:text-sm text-sage-800 max-w-xl">
            Track your registered textile waste batches, monitor physical collections, and see the final community destinations of your garments.
          </p>
        </div>
        <button
          onClick={() => setActivePage('register-batch')}
          className="px-5 py-3 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs md:text-sm shadow-md transition-all flex items-center gap-2 self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" /> Register New Batch
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          title="Total Registered"
          value={loading ? '...' : summary.totalRegisteredKg || 0}
          unit="kg"
          icon={Package}
          color="forest"
          subtitle={`${summary.totalBatches || 0} batches registered`}
        />
        <StatCard
          title="Collected &amp; Verified"
          value={loading ? '...' : summary.totalCollectedKg || 0}
          unit="kg"
          icon={CheckCircle2}
          color="emerald"
          subtitle="Verified by collection staff"
        />
        <StatCard
          title="Pending Pickups"
          value={loading ? '...' : summary.pendingCollections || 0}
          icon={Clock}
          color="amber"
          subtitle="Scheduled for physical pickup"
        />
        <StatCard
          title="Successfully Recovered"
          value={loading ? '...' : summary.totalRecoveredKg || 0}
          unit="kg"
          icon={TrendingUp}
          color="blue"
          subtitle={`${summary.completedDonations || 0} batches completed`}
        />
      </div>

      {/* Recent Submissions */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-charcoal">Recent Textile Batches</h2>
            <p className="text-xs text-sage-600">Active submissions and their latest lifecycle milestones</p>
          </div>
          <button
            onClick={() => setActivePage('my-donations')}
            className="text-xs font-bold text-forest-800 hover:underline flex items-center gap-1"
          >
            View All Donations <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {data?.recentDonations?.length === 0 ? (
          <div className="text-center py-8 text-xs text-sage-600">
            No donations registered yet. Click "Register New Batch" above to start!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-100 text-sage-600 uppercase text-[10px] font-bold">
                  <th className="py-2.5">Batch ID</th>
                  <th className="py-2.5">Material</th>
                  <th className="py-2.5">Quantity</th>
                  <th className="py-2.5">Condition</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5">Destination</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-50 text-charcoal">
                {data?.recentDonations?.map((b) => (
                  <tr key={b.batchId} className="hover:bg-warmbg/50 transition-colors">
                    <td className="py-3 font-mono font-bold text-forest-900">{b.batchId}</td>
                    <td className="py-3 font-medium">{b.textileType}</td>
                    <td className="py-3 font-semibold">{b.quantityKg} kg</td>
                    <td className="py-3 text-sage-700">{b.condition}</td>
                    <td className="py-3"><StatusBadge status={b.status} size="sm" /></td>
                    <td className="py-3 text-sage-800 max-w-xs truncate">{b.finalDestination}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          if (onSelectBatch) onSelectBatch(b.batchId);
                          setActivePage('track-donation');
                        }}
                        className="text-xs font-bold text-forest-800 hover:underline"
                      >
                        Track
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
