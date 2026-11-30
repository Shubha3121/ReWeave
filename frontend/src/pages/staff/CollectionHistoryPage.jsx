import React, { useEffect, useState } from 'react';
import { batchApi } from '../../api';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { History, Package, Search } from 'lucide-react';

export default function CollectionHistoryPage() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadBatches() {
      try {
        const res = await batchApi.getAllBatches();
        // Completed pickups and inspections
        const history = (res.batches || []).filter((b) =>
          !['Registered', 'Collection Pending'].includes(b.status)
        );
        setBatches(history);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadBatches();
  }, []);

  const filtered = batches.filter((b) =>
    b.batchId.toLowerCase().includes(search.toLowerCase()) ||
    b.textileType.toLowerCase().includes(search.toLowerCase()) ||
    (b.recommendedRecovery && b.recommendedRecovery.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal">Collection &amp; Inspection History</h1>
          <p className="text-xs text-sage-700">Archived log of all materials physically collected and classified</p>
        </div>
        <div className="w-full sm:w-64">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search history..."
            className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-sage-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-sage-600">Loading history...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState title="No collection records found" message="No processed batches match your query." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-200 bg-warmbg text-sage-800 uppercase text-[10px] font-bold">
                  <th className="p-3.5">Batch ID</th>
                  <th className="p-3.5">Material</th>
                  <th className="p-3.5">Verified Qty</th>
                  <th className="p-3.5">Condition</th>
                  <th className="p-3.5">Classified Pathway</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Destination</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {filtered.map((b) => (
                  <tr key={b.batchId} className="hover:bg-warmbg/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-forest-900">{b.batchId}</td>
                    <td className="p-3.5 font-semibold">{b.textileType}</td>
                    <td className="p-3.5 font-bold text-forest-800">{b.collectedQuantityKg} kg</td>
                    <td className="p-3.5 text-sage-700">{b.condition}</td>
                    <td className="p-3.5 font-bold text-purple-700">{b.recommendedRecovery || 'N/A'}</td>
                    <td className="p-3.5"><StatusBadge status={b.status} size="sm" /></td>
                    <td className="p-3.5 text-sage-800 max-w-xs truncate">{b.finalDestination || 'In recovery pipeline'}</td>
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
