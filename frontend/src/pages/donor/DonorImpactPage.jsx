import React, { useEffect, useState } from 'react';
import { authApi } from '../../api';
import { Compass, Leaf, TreePine, Droplets, Zap, Sparkles } from 'lucide-react';

export default function DonorImpactPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadImpact() {
      try {
        const res = await authApi.getDashboard();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadImpact();
  }, []);

  const recoveredKg = data?.summary?.totalRecoveredKg || 0;
  const collectedKg = data?.summary?.totalCollectedKg || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm">
        <span className="text-xs font-bold uppercase tracking-wider text-forest-800 flex items-center gap-1.5">
          <Leaf className="w-4 h-4 text-forest-700" /> UN SDG 12 Circular Impact
        </span>
        <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal mt-1">Your Personal Contribution</h1>
        <p className="mt-1 text-xs md:text-sm text-sage-800 max-w-xl">
          By registering your unused textiles through ReWeave, you divert solid waste from landfills and directly support circular material loops.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="p-5 rounded-2xl bg-forest-50 border border-forest-100">
            <span className="text-xs font-bold text-forest-800 uppercase">Textile Waste Diverted</span>
            <div className="text-3xl font-extrabold text-forest-900 mt-2">
              {loading ? '...' : `${collectedKg} kg`}
            </div>
            <p className="text-[11px] text-forest-700 mt-1">Total physical material collected</p>
          </div>

          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100">
            <span className="text-xs font-bold text-emerald-800 uppercase">Successfully Recovered</span>
            <div className="text-3xl font-extrabold text-emerald-900 mt-2">
              {loading ? '...' : `${recoveredKg} kg`}
            </div>
            <p className="text-[11px] text-emerald-700 mt-1">Processed by donation / repair / upcycling</p>
          </div>

          <div className="p-5 rounded-2xl bg-warmbg border border-sage-200">
            <span className="text-xs font-bold text-sage-800 uppercase">Circular Efficiency</span>
            <div className="text-3xl font-extrabold text-charcoal mt-2">
              {collectedKg > 0 ? `${((recoveredKg / collectedKg) * 100).toFixed(1)}%` : '0%'}
            </div>
            <p className="text-[11px] text-sage-600 mt-1">Personal recovery rate</p>
          </div>
        </div>
      </div>
    </div>
  );
}
