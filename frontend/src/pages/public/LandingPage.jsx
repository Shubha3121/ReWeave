import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { statsApi } from '../../api';
import {
  Recycle,
  Leaf,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Building2,
  Users,
  Layers,
  HeartHandshake,
  Wrench,
  Flame,
  CheckCircle2,
  TrendingUp,
  BarChart3
} from 'lucide-react';

export default function LandingPage({ setActivePage }) {
  const { quickLogin } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await statsApi.getSustainability();
        setMetrics(res.metrics);
      } catch (e) {
        console.error("Failed to load sustainability metrics:", e);
      } finally {
        setLoadingMetrics(false);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24 bg-gradient-to-b from-forest-50/60 to-warmbg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-bold border border-forest-200 mb-6">
              <Leaf className="w-3.5 h-3.5" /> Aligned with UN SDG 12: Responsible Consumption
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-charcoal tracking-tight leading-[1.15]">
              Closing the loop on <span className="text-forest-800 underline decoration-sage-300">textile waste</span>.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-sage-800 leading-relaxed max-w-2xl">
              ReWeave is an intelligent circular material platform connecting households, tailors, and garment producers with donation centres, repair studios, upcycling workshops, and recycling facilities.
            </p>

            {/* Call to Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={() => setActivePage('register')}
                className="px-6 py-3.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2"
              >
                Register Textile Waste <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActivePage('login')}
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-sage-50 text-charcoal font-bold text-sm border border-sage-300 shadow-sm transition-all"
              >
                Browse Available Materials
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Real-time Sustainability Dashboard Metrics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-sage-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-sage-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-forest-800 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> Real Platform Metrics
              </span>
              <h2 className="text-xl md:text-2xl font-extrabold text-charcoal mt-1">Live Material Recovery Impact</h2>
            </div>
            <div className="text-xs text-sage-600 font-medium">
              Calculated strictly from verified database records (Zero fabricated figures)
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
            <div className="p-4 rounded-xl bg-warmbg/60 border border-sage-100">
              <span className="text-xs font-semibold text-sage-600 uppercase">Total Waste Registered</span>
              <div className="mt-2 text-2xl md:text-3xl font-extrabold text-charcoal">
                {loadingMetrics ? '...' : `${metrics?.totalRegisteredKg || 0} kg`}
              </div>
              <span className="text-[11px] text-sage-500">From verified donors</span>
            </div>

            <div className="p-4 rounded-xl bg-forest-50/50 border border-forest-100">
              <span className="text-xs font-semibold text-forest-800 uppercase">Physically Collected</span>
              <div className="mt-2 text-2xl md:text-3xl font-extrabold text-forest-900">
                {loadingMetrics ? '...' : `${metrics?.totalCollectedKg || 0} kg`}
              </div>
              <span className="text-[11px] text-forest-600">Verified by collection staff</span>
            </div>

            <div className="p-4 rounded-xl bg-warmbg/60 border border-sage-100">
              <span className="text-xs font-semibold text-sage-600 uppercase">Available in Inventory</span>
              <div className="mt-2 text-2xl md:text-3xl font-extrabold text-charcoal">
                {loadingMetrics ? '...' : `${metrics?.totalAvailableKg || 0} kg`}
              </div>
              <span className="text-[11px] text-sage-500">Open for recovery requests</span>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100">
              <span className="text-xs font-semibold text-emerald-800 uppercase">Recovery Rate</span>
              <div className="mt-2 text-2xl md:text-3xl font-extrabold text-emerald-900">
                {loadingMetrics ? '...' : `${metrics?.recoveryRate || 0}%`}
              </div>
              <span className="text-[11px] text-emerald-700">Diverted from landfills</span>
            </div>
          </div>
        </div>
      </section>

      {/* How the Circular System Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Circular Lifecycle</span>
          <h2 className="text-3xl font-extrabold text-charcoal mt-1">From Textile Waste to High-Value Reuse</h2>
          <p className="mt-3 text-sm text-sage-800 leading-relaxed">
            Every textile batch is tracked through an auditable, timestamped lifecycle from household decluttering to community redistribution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
          <div className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm relative">
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center font-extrabold text-sm mb-4">
              1
            </div>
            <h3 className="text-base font-bold text-charcoal">Waste Registration</h3>
            <p className="mt-2 text-xs text-sage-700 leading-relaxed">
              Donors submit details on textile type, condition, quantity, and scheduled pickup address.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm relative">
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center font-extrabold text-sm mb-4">
              2
            </div>
            <h3 className="text-base font-bold text-charcoal">Collection &amp; Inspection</h3>
            <p className="mt-2 text-xs text-sage-700 leading-relaxed">
              Field logistics staff verify actual physical weight and inspect fabric integrity on-site.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm relative">
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center font-extrabold text-sm mb-4">
              3
            </div>
            <h3 className="text-base font-bold text-charcoal">Strategy Classification</h3>
            <p className="mt-2 text-xs text-sage-700 leading-relaxed">
              Rule-based strategy evaluates wear condition and fiber composition to recommend optimal recovery pathways.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm relative">
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center font-extrabold text-sm mb-4">
              4
            </div>
            <h3 className="text-base font-bold text-charcoal">Allocation &amp; Recovery</h3>
            <p className="mt-2 text-xs text-sage-700 leading-relaxed">
              Verified organizations request inventory, process items, and log final beneficiary destinations.
            </p>
          </div>
        </div>
      </section>

      {/* 4 Dedicated Recovery Pathways */}
      <section className="bg-white py-16 border-y border-sage-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Recovery Pathways</span>
            <h2 className="text-3xl font-extrabold text-charcoal mt-1">Multi-Tier Circular Ecosystem</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            <div className="p-6 rounded-2xl bg-warmbg border border-sage-200">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-charcoal">Donation Centres</h3>
              <p className="mt-2 text-xs text-sage-700 leading-relaxed">
                Direct redistribution of wearable, good-condition garments to vulnerable communities and relief shelters.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-warmbg border border-sage-200">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center mb-4">
                <Wrench className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-charcoal">Repair Units</h3>
              <p className="mt-2 text-xs text-sage-700 leading-relaxed">
                Minor stitching, zipper replacement, and patch mending extending garment lifespan by years.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-warmbg border border-sage-200">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-charcoal">Upcycling Studios</h3>
              <p className="mt-2 text-xs text-sage-700 leading-relaxed">
                Creative transformation of scraps and damaged denim into bags, quilts, lifestyle products, and insulation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-warmbg border border-sage-200">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center mb-4">
                <Recycle className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-charcoal">Recycling Facilities</h3>
              <p className="mt-2 text-xs text-sage-700 leading-relaxed">
                Mechanical granulating, fiber garnetting, and chemical polymer recovery returning raw materials to industry.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Demo Login Bar for Viva Evaluation */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-forest-900 rounded-2xl p-6 md:p-8 text-white shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" /> Academic Viva / Demo Evaluation Mode
              </div>
              <h3 className="text-xl md:text-2xl font-extrabold mt-1">Evaluate Any User Role in 1-Click</h3>
              <p className="text-xs text-forest-200 mt-1 max-w-xl">
                Click below to instantly sign in with pre-populated credentials and inspect the role-specific dashboards.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => { quickLogin('donor'); setActivePage('dashboard'); }}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white text-white hover:text-forest-950 font-bold text-xs border border-white/20 transition-all flex items-center gap-2"
              >
                <span>Sophia (Textile Donor)</span>
                <span className="text-[10px] bg-forest-800 text-white px-2 py-0.5 rounded-full">1-Click</span>
              </button>
              <button
                onClick={() => { quickLogin('collector'); setActivePage('dashboard'); }}
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-charcoal font-bold text-xs transition-all shadow-md flex items-center gap-2"
              >
                <span>Marcus (Material Collector)</span>
                <span className="text-[10px] bg-amber-950 text-white px-2 py-0.5 rounded-full">1-Click</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
