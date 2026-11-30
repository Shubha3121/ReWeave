import React, { useEffect, useState } from 'react';
import { batchApi } from '../../api';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { Layers, Search, Filter, Eye, CheckCircle2, Clock, Sparkles } from 'lucide-react';

export default function InventoryPage({ onSelectBatch, setActivePage }) {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Recovered'); // Default strictly to Recovered!

  useEffect(() => {
    async function loadAll() {
      try {
        const res = await batchApi.getAllBatches();
        setBatches(res.batches || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const countFor = (status) => batches.filter((b) => b.status === status).length;

  const filtered = batches.filter((b) => {
    const matchesSearch =
      b.batchId.toLowerCase().includes(search.toLowerCase()) ||
      b.textileType.toLowerCase().includes(search.toLowerCase()) ||
      b.donorName?.toLowerCase().includes(search.toLowerCase()) ||
      b.collectionAddress?.toLowerCase().includes(search.toLowerCase());
    
    let matchesStatus = true;
    if (statusFilter === 'Recovered') {
      matchesStatus = b.status === 'Recovered';
    } else if (statusFilter === 'Booked') {
      matchesStatus = b.status === 'Booked' || b.status === 'Collection Pending';
    } else if (statusFilter === 'Available') {
      matchesStatus = b.status === 'Available' || b.status === 'Registered';
    } else if (statusFilter !== 'All') {
      matchesStatus = b.status === statusFilter;
    }
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal">Recovered Materials &amp; Inventory</h1>
          <p className="text-xs text-sage-700">
            {statusFilter === 'Recovered' 
              ? 'Displaying verified textile waste successfully diverted and recovered from landfill' 
              : 'Centralized directory of textile batches across collection milestones'}
          </p>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-sage-200 pb-3">
        <button
          onClick={() => setStatusFilter('Recovered')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            statusFilter === 'Recovered'
              ? 'bg-forest-800 text-white shadow-sm'
              : 'bg-white hover:bg-sage-50 text-charcoal border border-sage-200'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Recovered Materials</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === 'Recovered' ? 'bg-forest-900 text-white' : 'bg-sage-100 text-sage-800'}`}>
            {countFor('Recovered')}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter('Booked')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            statusFilter === 'Booked'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white hover:bg-sage-50 text-charcoal border border-sage-200'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Booked Pickups</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === 'Booked' ? 'bg-amber-700 text-white' : 'bg-sage-100 text-sage-800'}`}>
            {countFor('Booked')}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter('Available')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            statusFilter === 'Available'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white hover:bg-sage-50 text-charcoal border border-sage-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Available (Registered)</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === 'Available' ? 'bg-blue-700 text-white' : 'bg-sage-100 text-sage-800'}`}>
            {countFor('Available') + countFor('Registered')}
          </span>
        </button>

        <button
          onClick={() => setStatusFilter('All')}
          className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
            statusFilter === 'All'
              ? 'bg-charcoal text-white shadow-sm'
              : 'bg-white hover:bg-sage-50 text-sage-700 border border-sage-200'
          }`}
        >
          All ({batches.length})
        </button>
      </div>

      {/* Search Input */}
      <div className="bg-white p-3 rounded-xl border border-sage-200 shadow-sm flex items-center gap-3">
        <Search className="w-4 h-4 text-sage-500 ml-2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by Batch ID, textile type, donor name, address..."
          className="w-full text-xs md:text-sm bg-transparent focus:outline-none"
        />
        {search && (
          <button onClick={() => setSearch('')} className="text-xs text-sage-500 hover:text-charcoal px-2">
            Clear
          </button>
        )}
      </div>

      {/* Cleaned Table */}
      <div className="bg-white rounded-2xl border border-sage-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-sage-600">Loading materials...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title={`No ${statusFilter === 'All' ? '' : statusFilter} Batches Found`}
              message={
                statusFilter === 'Recovered'
                  ? 'No batches have been picked up and recovered yet. Collect scheduled pickups to see them here!'
                  : 'No textile batches currently match this filter criteria.'
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-200 bg-warmbg text-sage-800 uppercase text-[10px] font-bold">
                  <th className="p-3">Batch ID</th>
                  <th className="p-3">Material &amp; Condition</th>
                  <th className="p-3">Weight (kg)</th>
                  <th className="p-3">Donor &amp; Pickup Address</th>
                  <th className="p-3">Pickup Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Recovery Pathway &amp; Destination</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {filtered.map((b) => {
                  const weightDisplay = b.status === 'Recovered'
                    ? `${b.recoveredQuantityKg || b.collectedQuantityKg || b.quantityKg} kg`
                    : `${b.quantityKg} kg`;

                  return (
                    <tr key={b.batchId} className="hover:bg-warmbg/40 transition-colors">
                      <td className="p-3 font-mono font-bold text-forest-900">{b.batchId}</td>
                      <td className="p-3">
                        <span className="font-semibold text-charcoal">{b.textileType}</span>
                        <span className="text-[10px] text-sage-500 block">{b.condition}</span>
                      </td>
                      <td className="p-3 font-bold text-forest-800">{weightDisplay}</td>
                      <td className="p-3">
                        <span className="font-medium">{b.donorName || 'Community Donor'}</span>
                        <span className="text-[10px] text-sage-500 block max-w-xs truncate">{b.collectionAddress}</span>
                      </td>
                      <td className="p-3 text-sage-700">{b.collectionDate || 'Pending'}</td>
                      <td className="p-3">
                        <StatusBadge status={b.status} size="sm" />
                      </td>
                      <td className="p-3">
                        {b.status === 'Recovered' ? (
                          <div>
                            <span className="font-semibold text-purple-800">{b.recommendedRecovery || 'Donation'}</span>
                            <span className="text-[10px] text-sage-600 block max-w-xs truncate">
                              {b.finalDestination || 'Community Reuse & Distribution Hub'}
                            </span>
                          </div>
                        ) : b.status === 'Booked' ? (
                          <span className="text-amber-800 text-[11px] font-medium">Pickup Scheduled</span>
                        ) : (
                          <span className="text-blue-800 text-[11px] font-medium">Available for Booking</span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => {
                            if (onSelectBatch) onSelectBatch(b.batchId);
                            setActivePage('track-donation');
                          }}
                          className="px-2.5 py-1 text-xs font-bold text-forest-800 hover:bg-forest-50 border border-forest-200 rounded-lg inline-flex items-center gap-1 transition-colors"
                          title="View Full Lifecycle Timeline"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
