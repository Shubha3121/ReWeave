import React, { useEffect, useState } from 'react';
import { authApi } from '../../api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  MapPin,
  ClipboardCheck,
  TrendingUp,
  Package,
  Layers,
  CheckCircle2,
  FolderSync,
  BarChart3,
  ArrowRight
} from 'lucide-react';

export default function CollectorDashboard({ setActivePage, onSelectBatch }) {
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

  const s = data?.summary || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Collector Workspace</span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal mt-1">Material Recovery Operations</h1>
          <p className="mt-1 text-xs md:text-sm text-sage-800 max-w-xl">
            Collect scheduled textile donations from donors with scale verification. Once collected, materials are immediately registered as Recovered and diverted from landfill.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActivePage('collector-pickups')}
            className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
          >
            <MapPin className="w-4 h-4" /> Pickups Queue ({s.pendingPickupsCount || 0})
          </button>
          <button
            onClick={() => setActivePage('inventory')}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-sage-50 text-charcoal font-bold text-xs border border-sage-300 shadow-sm transition-all flex items-center gap-1.5"
          >
            <Layers className="w-4 h-4" /> Recovered Materials
          </button>
          <button
            onClick={() => setActivePage('reports')}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-sage-50 text-charcoal font-bold text-xs border border-sage-300 shadow-sm transition-all flex items-center gap-1.5"
          >
            <BarChart3 className="w-4 h-4" /> Reports
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          title="Recovery Rate"
          value={loading ? '...' : `${s.recoveryRate || 0}%`}
          icon={TrendingUp}
          color="emerald"
          subtitle="100% of collected recovered"
        />
        <StatCard
          title="Collected & Recovered"
          value={loading ? '...' : s.totalRecoveredKg || s.totalCollectedKg || 0}
          unit="kg"
          icon={CheckCircle2}
          color="forest"
          subtitle="Diverted from landfill"
        />
        <StatCard
          title="Pending Pickups"
          value={loading ? '...' : s.pendingPickupsCount || 0}
          icon={MapPin}
          color="amber"
          subtitle="Awaiting field pickup"
        />
        <StatCard
          title="Total Registered Waste"
          value={loading ? '...' : s.totalRegisteredKg || 0}
          unit="kg"
          icon={Package}
          color="blue"
          subtitle="From community donors"
        />
      </div>

      {/* Action Shortcut Banners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          onClick={() => setActivePage('collector-pickups')}
          className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-all space-y-3"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-charcoal">1. Scheduled Pickups &amp; Instant Recovery</h3>
          <p className="text-xs text-sage-700 leading-relaxed">
            Verify actual collected weights on-site with portable scales. Batches are immediately registered as Recovered!
          </p>
        </div>

        <div
          onClick={() => setActivePage('inventory')}
          className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-all space-y-3"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-800 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-charcoal">2. Recovered Materials Inventory</h3>
          <p className="text-xs text-sage-700 leading-relaxed">
            Search, filter, and review all collected materials across Cotton, Denim, Silk, Wool, and Linen.
          </p>
        </div>

        <div
          onClick={() => setActivePage('reports')}
          className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-all space-y-3"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-charcoal">3. Sustainability Impact &amp; Reports</h3>
          <p className="text-xs text-sage-700 leading-relaxed">
            Inspect real mathematical recovery metrics, visual trends, and export CSV audit reports.
          </p>
        </div>
      </div>

      {/* Pickups Queue Table */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-charcoal">Scheduled Pickups Queue</h2>
            <p className="text-xs text-sage-600">Pending batches awaiting on-site collection</p>
          </div>
          <button
            onClick={() => setActivePage('collector-pickups')}
            className="text-xs font-bold text-forest-800 hover:underline flex items-center gap-1"
          >
            View All Pickups <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {s.recentPickups?.length === 0 ? (
          <div className="text-center py-8 text-xs text-sage-600">
            No scheduled pickups in queue at this time.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-100 text-sage-600 uppercase text-[10px] font-bold">
                  <th className="py-2.5">Batch ID</th>
                  <th className="py-2.5">Donor</th>
                  <th className="py-2.5">Material</th>
                  <th className="py-2.5">Est. Qty</th>
                  <th className="py-2.5">Pickup Date</th>
                  <th className="py-2.5">Address</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-50 text-charcoal">
                {s.recentPickups?.map((b) => (
                  <tr key={b.batchId} className="hover:bg-warmbg/50 transition-colors">
                    <td className="py-3 font-mono font-bold text-forest-900">{b.batchId}</td>
                    <td className="py-3 font-medium">{b.donorName}</td>
                    <td className="py-3">{b.textileType}</td>
                    <td className="py-3 font-bold">{b.quantityKg} kg</td>
                    <td className="py-3 text-sage-700">{b.collectionDate}</td>
                    <td className="py-3 text-sage-800 max-w-xs truncate">{b.collectionAddress}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => {
                          if (onSelectBatch) onSelectBatch(b.batchId);
                          setActivePage('collector-pickups');
                        }}
                        className="px-3 py-1 rounded-lg bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs"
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
