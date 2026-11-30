import React, { useEffect, useState } from 'react';
import { authApi, statsApi } from '../../api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  TrendingUp,
  Package,
  Layers,
  CheckCircle2,
  Users,
  Building2,
  Inbox,
  FileCheck2,
  BarChart3,
  ArrowRight
} from 'lucide-react';

export default function AdminDashboard({ setActivePage }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await authApi.getDashboard();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const s = data?.summary || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Governance &amp; Oversight</span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal mt-1">Platform Executive Dashboard</h1>
          <p className="mt-1 text-xs md:text-sm text-sage-800 max-w-xl">
            Real-time circular textile recovery metrics, inventory allocation controls, partner approvals, and SDG 12 compliance monitoring.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActivePage('request-approvals')}
            className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <Inbox className="w-4 h-4" /> Review Requests ({s.pendingMaterialRequests || 0})
          </button>
          <button
            onClick={() => setActivePage('reports')}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-sage-50 text-charcoal font-bold text-xs border border-sage-300 shadow-sm transition-all flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" /> Sustainability Reports
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          title="Overall Recovery Rate"
          value={loading ? '...' : `${s.recoveryRate || 0}%`}
          icon={TrendingUp}
          color="emerald"
          subtitle="Verified recovered / collected"
        />
        <StatCard
          title="Collected Material"
          value={loading ? '...' : s.totalCollectedKg || 0}
          unit="kg"
          icon={Package}
          color="forest"
          subtitle="Verified by field staff"
        />
        <StatCard
          title="Available in Stock"
          value={loading ? '...' : s.totalAvailableKg || 0}
          unit="kg"
          icon={Layers}
          color="blue"
          subtitle="Open for allocation"
        />
        <StatCard
          title="Verified Recovered"
          value={loading ? '...' : s.totalRecoveredKg || 0}
          unit="kg"
          icon={CheckCircle2}
          color="amber"
          subtitle="Direct reuse, repair, upcycling"
        />
      </div>

      {/* Secondary Operational Counts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          onClick={() => setActivePage('user-management')}
          className="bg-white p-5 rounded-xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sage-600 uppercase">Registered Donors</span>
            <Users className="w-4 h-4 text-forest-800" />
          </div>
          <div className="text-2xl font-extrabold text-charcoal mt-2">{s.totalDonors || 0}</div>
          <span className="text-[11px] text-forest-700 font-medium">Manage user accounts →</span>
        </div>

        <div
          onClick={() => setActivePage('org-management')}
          className="bg-white p-5 rounded-xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sage-600 uppercase">Recovery Partners</span>
            <Building2 className="w-4 h-4 text-forest-800" />
          </div>
          <div className="text-2xl font-extrabold text-charcoal mt-2">{s.totalOrganizations || 0}</div>
          <span className="text-[11px] text-amber-700 font-medium">
            {s.pendingOrgVerifications || 0} pending verification →
          </span>
        </div>

        <div
          onClick={() => setActivePage('request-approvals')}
          className="bg-white p-5 rounded-xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sage-600 uppercase">Pending Requests</span>
            <Inbox className="w-4 h-4 text-forest-800" />
          </div>
          <div className="text-2xl font-extrabold text-charcoal mt-2">{s.pendingMaterialRequests || 0}</div>
          <span className="text-[11px] text-forest-700 font-medium">Allocate inventory →</span>
        </div>

        <div
          onClick={() => setActivePage('recovery-verification')}
          className="bg-white p-5 rounded-xl border border-sage-200 shadow-sm hover:shadow-md cursor-pointer transition-shadow"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sage-600 uppercase">Unverified Logs</span>
            <FileCheck2 className="w-4 h-4 text-forest-800" />
          </div>
          <div className="text-2xl font-extrabold text-charcoal mt-2">{s.unverifiedRecoveries || 0}</div>
          <span className="text-[11px] text-forest-700 font-medium">Verify recovery reports →</span>
        </div>
      </div>
    </div>
  );
}
