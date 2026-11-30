import React, { useEffect, useState } from 'react';
import { batchApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { MapPin, Calendar, Scale, CheckCircle2, User, Phone, Search } from 'lucide-react';

export default function CollectorPickupsPage({ setActivePage, onSelectBatch }) {
  const { addToast } = useNotification();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('All'); // 'All', 'Booked', 'Available'

  // Collect Modal
  const [activeBatch, setActiveBatch] = useState(null);
  const [verifiedWeight, setVerifiedWeight] = useState('');
  const [recoveryMethod, setRecoveryMethod] = useState('Donation');
  const [destination, setDestination] = useState('Community Reuse & Distribution Hub');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPickups = async () => {
    try {
      const res = await batchApi.getAllBatches();
      const pending = (res.batches || []).filter((b) =>
        ['Available', 'Registered', 'Booked', 'Collection Pending'].includes(b.status)
      );
      setBatches(pending);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickups();
  }, []);

  const handleBookBatch = async (batchId, collectionDate) => {
    try {
      await batchApi.bookBatch(batchId, { collectionDate });
      addToast(`Batch ${batchId} booked for pickup!`, 'success');
      fetchPickups();
    } catch (err) {
      addToast(err.message || 'Failed to book pickup', 'error');
    }
  };

  const openCollectModal = (batch) => {
    setActiveBatch(batch);
    setVerifiedWeight(batch.quantityKg);
    setRecoveryMethod(batch.condition === 'Good condition' ? 'Donation' : batch.condition === 'Slightly damaged' ? 'Repair' : 'Recycling');
    setDestination('Community Reuse & Distribution Hub');
    setNotes('');
  };

  const handleVerifyCollection = async () => {
    if (!activeBatch) return;
    const weight = parseFloat(verifiedWeight);
    if (isNaN(weight) || weight <= 0) {
      addToast('Please enter a valid positive weight in kg.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await batchApi.collectBatch(activeBatch.batchId, {
        collectedQuantityKg: weight,
        recoveryMethod,
        destination,
        notes: notes.trim(),
      });
      addToast(`Batch ${activeBatch.batchId} picked up & registered as Recovered! (${weight} kg)`, 'success');
      setActiveBatch(null);
      fetchPickups();
    } catch (err) {
      addToast(err.message || 'Collection failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const bookedCount = batches.filter((b) => ['Booked', 'Collection Pending'].includes(b.status)).length;
  const availableCount = batches.filter((b) => ['Available', 'Registered'].includes(b.status)).length;

  const filtered = batches.filter((b) => {
    const matchesSearch =
      b.batchId.toLowerCase().includes(search.toLowerCase()) ||
      b.textileType.toLowerCase().includes(search.toLowerCase()) ||
      b.donorName?.toLowerCase().includes(search.toLowerCase()) ||
      b.collectionAddress?.toLowerCase().includes(search.toLowerCase());

    let matchesTab = true;
    if (filterTab === 'Booked') {
      matchesTab = ['Booked', 'Collection Pending'].includes(b.status);
    } else if (filterTab === 'Available') {
      matchesTab = ['Available', 'Registered'].includes(b.status);
    }
    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal">Pickups &amp; Collection Queue</h1>
          <p className="text-xs text-sage-700">
            Book scheduled routes for available donations and register verified materials as Recovered
          </p>
        </div>
        <div className="w-full sm:w-72">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by address, donor, ID..."
            className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-sage-200 pb-3">
        <button
          onClick={() => setFilterTab('All')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            filterTab === 'All' ? 'bg-forest-800 text-white shadow-sm' : 'bg-white text-sage-700 border border-sage-200'
          }`}
        >
          All Pickups ({batches.length})
        </button>
        <button
          onClick={() => setFilterTab('Booked')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            filterTab === 'Booked' ? 'bg-amber-600 text-white shadow-sm' : 'bg-white text-charcoal border border-sage-200'
          }`}
        >
          Booked Pickups ({bookedCount})
        </button>
        <button
          onClick={() => setFilterTab('Available')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            filterTab === 'Available' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-charcoal border border-sage-200'
          }`}
        >
          Available for Pickup ({availableCount})
        </button>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-2xl border border-sage-200 text-center text-xs text-sage-600">
          Loading pickups queue...
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Pickups in this Queue"
          message="No textile waste batches currently match your selected pickup status."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((b) => {
            const isAvailable = ['Available', 'Registered'].includes(b.status);
            const isBooked = ['Booked', 'Collection Pending'].includes(b.status);

            return (
              <div key={b.batchId} className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-sage-100">
                    <span className="font-mono font-bold text-sm text-forest-900">{b.batchId}</span>
                    <StatusBadge status={b.status} size="sm" />
                  </div>

                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-sage-600">Textile Type:</span>
                      <span className="font-bold text-charcoal">{b.textileType} ({b.condition})</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sage-600">Quantity to Collect:</span>
                      <span className="font-bold text-forest-800 text-sm">{b.quantityKg} kg</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sage-600">Scheduled Date:</span>
                      <span className="font-semibold text-charcoal flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-sage-500" /> {b.collectionDate || 'Flexible'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sage-600">Donor Name:</span>
                      <span className="font-medium text-charcoal flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-sage-500" /> {b.donorName || 'Community Donor'}
                      </span>
                    </div>
                    <div className="pt-2">
                      <span className="text-sage-600 block mb-0.5">Pickup Location:</span>
                      <p className="font-medium text-charcoal flex items-start gap-1 bg-warmbg p-2 rounded-lg border border-sage-100">
                        <MapPin className="w-4 h-4 text-forest-700 flex-shrink-0 mt-0.5" />
                        {b.collectionAddress}
                      </p>
                    </div>
                    {b.description && (
                      <p className="text-sage-600 italic text-[11px] pt-1">
                        Note: "{b.description}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-sage-100">
                  {isAvailable && (
                    <button
                      onClick={() => handleBookBatch(b.batchId, b.collectionDate)}
                      className="flex-1 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs transition-colors"
                    >
                      Book Pickup
                    </button>
                  )}
                  <button
                    onClick={() => openCollectModal(b)}
                    className="flex-1 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Pick Up &amp; Mark Recovered
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Collect Modal */}
      <Modal
        isOpen={!!activeBatch}
        onClose={() => setActiveBatch(null)}
        title={`Verify Pickup & Register Recovered: ${activeBatch?.batchId}`}
      >
        <div className="space-y-4">
          <div className="p-3 bg-warmbg rounded-xl text-xs space-y-1">
            <div><span className="text-sage-600">Material:</span> <span className="font-bold">{activeBatch?.textileType} ({activeBatch?.condition})</span></div>
            <div><span className="text-sage-600">Estimated by Donor:</span> <span className="font-bold">{activeBatch?.quantityKg} kg</span></div>
            <div><span className="text-sage-600">Pickup Address:</span> <span>{activeBatch?.collectionAddress}</span></div>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] leading-relaxed">
            🌿 <strong>Immediate Recovery:</strong> Once collected and weighed, this batch will be directly registered as <strong>Recovered</strong> and counted toward your diversion rate.
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">
              Actual Scale Weight (kg) *
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              required
              value={verifiedWeight}
              onChange={(e) => setVerifiedWeight(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Recovery Pathway</label>
              <select
                value={recoveryMethod}
                onChange={(e) => setRecoveryMethod(e.target.value)}
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
              >
                <option value="Donation">Donation (Direct reuse)</option>
                <option value="Repair">Repair (Mending &amp; restitch)</option>
                <option value="Upcycling">Upcycling (Repurposing)</option>
                <option value="Recycling">Recycling (Fiber reclaim)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Destination / Beneficiary</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Community Reuse Hub"
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Collector Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Clean dry textile verified on calibrated scale."
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-sage-100">
            <button
              onClick={() => setActiveBatch(null)}
              className="px-4 py-2 text-xs font-semibold text-sage-700 hover:underline"
            >
              Cancel
            </button>
            <button
              onClick={handleVerifyCollection}
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
            >
              {submitting ? 'Registering...' : 'Collect & Register as Recovered'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
