import React, { useEffect, useState } from 'react';
import { statsApi, organizationApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { Download, Filter, BarChart3, TrendingUp, Leaf } from 'lucide-react';

export default function ReportsPage() {
  const { addToast } = useNotification();
  const [metrics, setMetrics] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [textileType, setTextileType] = useState('All');
  const [orgId, setOrgId] = useState('All');
  const [orgs, setOrgs] = useState([]);

  useEffect(() => {
    async function loadInitial() {
      try {
        const orgRes = await organizationApi.listOrganizations();
        setOrgs(orgRes.organizations || []);
      } catch (err) {
        console.error(err);
      }
    }
    loadInitial();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [metRes, chartRes] = await Promise.all([
        statsApi.getSustainability({
          startDate,
          endDate,
          textileType,
          organizationId: orgId,
        }),
        statsApi.getCharts(),
      ]);
      setMetrics(metRes.metrics);
      setCharts(chartRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [startDate, endDate, textileType, orgId]);

  const handleExportCsv = async () => {
    try {
      await statsApi.exportCsv();
      addToast('Sustainability report CSV downloaded successfully', 'success');
    } catch (err) {
      addToast('Failed to export CSV', 'error');
    }
  };

  const COLORS = ['#166534', '#86A789', '#2563EB', '#D97706', '#9333EA', '#DC2626'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800 flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-forest-700" /> UN SDG Target 12.5 Audit
          </span>
          <h1 className="text-2xl font-extrabold text-charcoal mt-1">Sustainability &amp; Recovery Reports</h1>
          <p className="text-xs text-sage-700">Verifiable material recovery rate and volume analytics calculated from recorded operations</p>
        </div>
        <button
          onClick={handleExportCsv}
          className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 self-start"
        >
          <Download className="w-4 h-4" /> Export CSV Report
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-sage-200 shadow-sm flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Textile Type</label>
          <select
            value={textileType}
            onChange={(e) => setTextileType(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
          >
            <option value="All">All Textiles</option>
            {['Cotton', 'Denim', 'Wool', 'Polyester', 'Silk', 'Linen', 'Mixed fabric', 'Other'].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Organization</label>
          <select
            value={orgId}
            onChange={(e) => setOrgId(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
          >
            <option value="All">All Organizations</option>
            {orgs.map((o) => (
              <option key={o.organizationId} value={o.organizationId}>{o.organizationName}</option>
            ))}
          </select>
        </div>

        <button
          onClick={() => { setStartDate(''); setEndDate(''); setTextileType('All'); setOrgId('All'); }}
          className="text-xs font-semibold text-sage-700 hover:underline mt-4 sm:mt-auto"
        >
          Reset
        </button>
      </div>

      {/* Primary Exact Numbers Breakdown */}
      <div className="bg-white rounded-2xl p-6 border border-sage-200 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-charcoal">Recovery Rate &amp; Material Balance</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-warmbg border border-sage-100">
            <span className="text-xs font-semibold text-sage-600 uppercase">Registered</span>
            <div className="text-2xl font-extrabold text-charcoal mt-1">{metrics?.totalRegisteredKg || 0} kg</div>
          </div>
          <div className="p-4 rounded-xl bg-forest-50 border border-forest-100">
            <span className="text-xs font-semibold text-forest-800 uppercase">Collected</span>
            <div className="text-2xl font-extrabold text-forest-900 mt-1">{metrics?.totalCollectedKg || 0} kg</div>
          </div>
          <div className="p-4 rounded-xl bg-warmbg border border-sage-100">
            <span className="text-xs font-semibold text-sage-600 uppercase">Available / Allocated</span>
            <div className="text-2xl font-extrabold text-charcoal mt-1">
              {metrics?.totalAvailableKg || 0} / {metrics?.totalAllocatedKg || 0} kg
            </div>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
            <span className="text-xs font-semibold text-emerald-800 uppercase">Recovery Rate</span>
            <div className="text-2xl font-extrabold text-emerald-900 mt-1">{metrics?.recoveryRate || 0}%</div>
            <span className="text-[10px] text-emerald-700">(Recovered / Collected) × 100</span>
          </div>
        </div>

        {/* Detailed Breakdown by Pathway */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          <div className="p-3 rounded-lg bg-warmbg text-center">
            <span className="text-[10px] uppercase font-bold text-sage-600 block">Direct Reuse</span>
            <span className="text-sm font-bold text-charcoal mt-1 block">{metrics?.totalReusedKg || 0} kg</span>
          </div>
          <div className="p-3 rounded-lg bg-warmbg text-center">
            <span className="text-[10px] uppercase font-bold text-sage-600 block">Donated</span>
            <span className="text-sm font-bold text-charcoal mt-1 block">{metrics?.totalDonatedKg || 0} kg</span>
          </div>
          <div className="p-3 rounded-lg bg-warmbg text-center">
            <span className="text-[10px] uppercase font-bold text-sage-600 block">Repaired</span>
            <span className="text-sm font-bold text-charcoal mt-1 block">{metrics?.totalRepairedKg || 0} kg</span>
          </div>
          <div className="p-3 rounded-lg bg-warmbg text-center">
            <span className="text-[10px] uppercase font-bold text-sage-600 block">Upcycled</span>
            <span className="text-sm font-bold text-charcoal mt-1 block">{metrics?.totalUpcycledKg || 0} kg</span>
          </div>
          <div className="p-3 rounded-lg bg-warmbg text-center">
            <span className="text-[10px] uppercase font-bold text-sage-600 block">Recycled</span>
            <span className="text-sm font-bold text-charcoal mt-1 block">{metrics?.totalRecycledKg || 0} kg</span>
          </div>
          <div className="p-3 rounded-lg bg-warmbg text-center">
            <span className="text-[10px] uppercase font-bold text-sage-600 block">Discarded</span>
            <span className="text-sm font-bold text-charcoal mt-1 block">{metrics?.totalDiscardedKg || 0} kg</span>
          </div>
        </div>
      </div>

      {/* Visual Recharts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Waste by Material Type */}
        <div className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-charcoal">Textile Waste Volume by Material Type (kg)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.wasteByMaterial || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="material" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="weightKg" fill="#166534" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Monthly Collection Trends */}
        <div className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-charcoal">Monthly Collection Trajectory (kg)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts?.monthlyCollectionTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="collectedKg" stroke="#166534" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Recovery Method Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-charcoal">Recovery Method Distribution (kg)</h3>
          <div className="h-64 w-full flex items-center justify-center">
            {charts?.recoveryMethodDistribution?.length === 0 ? (
              <span className="text-xs text-sage-600">No verified recovery data yet</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts?.recoveryMethodDistribution || []}
                    dataKey="quantityKg"
                    nameKey="method"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {(charts?.recoveryMethodDistribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 4: Recovered vs Discarded */}
        <div className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-charcoal">Circular Recovery vs. Controlled Disposal (kg)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.recoveredVsDiscarded || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="weightKg" fill="#86A789" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
