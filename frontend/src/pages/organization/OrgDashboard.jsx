import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { Layers, Inbox, FolderSync, CheckCircle2, Search, ArrowRight, ShieldCheck, Building2 } from 'lucide-react';

export default function OrgDashboard({ setActivePage }) {
  const { user } = useAuth();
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
      {/* Organization Header */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-800">
              {data?.organizationType || 'Recovery Organization'}
            </span>
            <StatusBadge status={data?.verificationStatus || 'Pending'} size="sm" />
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal mt-1">
            {data?.organizationName || user?.name}
          </h1>
          <p className="mt-1 text-xs md:text-sm text-sage-800 max-w-xl">
            Request verified textile materials from the centralized inventory, process items through circular pathways, and log recovery records.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActivePage('browse-materials')}
            className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <Search className="w-4 h-4" /> Browse Inventory
          </button>
          <button
            onClick={() => setActivePage('record-recovery')}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-sage-50 text-charcoal font-bold text-xs border border-sage-300 shadow-sm transition-all flex items-center gap-2"
          >
            <FolderSync className="w-4 h-4" /> Record Recovery
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          title="Material Requests"
          value={loading ? '...' : summary.totalRequests || 0}
          icon={Inbox}
          color="forest"
          subtitle={`${summary.pendingRequests || 0} pending review`}
        />
        <StatCard
          title="Allocated Material"
          value={loading ? '...' : summary.totalAllocatedKg || 0}
          unit="kg"
          icon={Layers}
          color="emerald"
          subtitle="Ready for recovery processing"
        />
        <StatCard
          title="Processed &amp; Recovered"
          value={loading ? '...' : summary.totalProcessedKg || 0}
          unit="kg"
          icon={CheckCircle2}
          color="blue"
          subtitle={`${summary.completedRecoveries || 0} operations verified`}
        />
        <StatCard
          title="Total Requested"
          value={loading ? '...' : summary.totalRequestedKg || 0}
          unit="kg"
          icon={Building2}
          color="amber"
          subtitle="Lifetime request volume"
        />
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          onClick={() => setActivePage('browse-materials')}
          className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-all space-y-3"
        >
          <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-charcoal">Available Material Inventory</h3>
          <p className="text-xs text-sage-700 leading-relaxed">
            Search verified textile batches sorted by fabric type, wear condition, and available quantity in kg.
          </p>
        </div>

        <div
          onClick={() => setActivePage('allocated-materials')}
          className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-all space-y-3"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-charcoal">Allocated Material Stock</h3>
          <p className="text-xs text-sage-700 leading-relaxed">
            View batches approved and allocated to your organization awaiting processing and recovery logging.
          </p>
        </div>

        <div
          onClick={() => setActivePage('record-recovery')}
          className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-all space-y-3"
        >
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center">
            <FolderSync className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-charcoal">Record Recovery Activity</h3>
          <p className="text-xs text-sage-700 leading-relaxed">
            Submit final processing reports detailing recovered kilograms and community beneficiaries.
          </p>
        </div>
      </div>
    </div>
  );
}
