import React, { useEffect, useState } from 'react';
import { batchApi, requestApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { Search, Filter, Layers, Calendar, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export default function BrowseMaterialsPage({ setActivePage }) {
  const { addToast } = useNotification();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [textileType, setTextileType] = useState('All');
  const [condition, setCondition] = useState('All');
  const [minQty, setMinQty] = useState('');

  // Request Modal State
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [reqQty, setReqQty] = useState('');
  const [purpose, setPurpose] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reqError, setReqError] = useState('');

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await batchApi.getInventory({
        textileType: textileType !== 'All' ? textileType : '',
        condition: condition !== 'All' ? condition : '',
        minQuantity: minQty || '',
      });
      setInventory(res.inventory || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [textileType, condition, minQty]);

  const openRequestModal = (batch) => {
    setSelectedBatch(batch);
    setReqQty(batch.availableQuantityKg);
    setPurpose('');
    setReqError('');
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBatch) return;

    const qty = parseFloat(reqQty);
    if (isNaN(qty) || qty <= 0) {
      setReqError('Please enter a valid requested quantity.');
      return;
    }

    if (qty > selectedBatch.availableQuantityKg) {
      setReqError(`Requested quantity cannot exceed available quantity (${selectedBatch.availableQuantityKg} kg).`);
      return;
    }

    if (!purpose || purpose.trim().length < 5) {
      setReqError('Please provide an intended purpose description (min 5 characters).');
      return;
    }

    setSubmitting(true);
    setReqError('');
    try {
      await requestApi.createRequest({
        batchId: selectedBatch.batchId,
        requestedQuantityKg: qty,
        intendedPurpose: purpose.trim(),
      });
      addToast(`Material request for ${qty} kg submitted! Pending admin review.`, 'success');
      setSelectedBatch(null);
      fetchInventory();
    } catch (err) {
      setReqError(err.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal">Available Textile Material Inventory</h1>
        <p className="text-xs text-sage-700">Search and request verified textile materials for circular recovery</p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-sage-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div>
            <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Textile Type</label>
            <select
              value={textileType}
              onChange={(e) => setTextileType(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
            >
              <option value="All">All Fabrics</option>
              {['Cotton', 'Denim', 'Wool', 'Polyester', 'Silk', 'Linen', 'Mixed fabric', 'Other'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
            >
              <option value="All">All Conditions</option>
              {['Good condition', 'Slightly damaged', 'Heavily damaged', 'Fabric scraps', 'Unusable'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-sage-600 mb-1">Min. Available (kg)</label>
            <input
              type="number"
              min="0"
              placeholder="e.g. 10"
              value={minQty}
              onChange={(e) => setMinQty(e.target.value)}
              className="w-24 px-3 py-1.5 text-xs rounded-lg border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>
        </div>

        <button
          onClick={() => { setTextileType('All'); setCondition('All'); setMinQty(''); }}
          className="text-xs font-semibold text-sage-700 hover:underline"
        >
          Reset Filters
        </button>
      </div>

      {/* Inventory Cards Grid */}
      {loading ? (
        <div className="bg-white p-8 rounded-2xl border border-sage-200 text-center text-xs text-sage-600">
          Loading inventory materials...
        </div>
      ) : inventory.length === 0 ? (
        <EmptyState
          title="No materials available"
          message="There are currently no verified textile batches in inventory matching your filters."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inventory.map((item) => (
            <div
              key={item.batchId}
              className="bg-white rounded-2xl border border-sage-200 shadow-sm p-6 flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-sage-100">
                  <span className="font-mono font-bold text-sm text-forest-900">{item.batchId}</span>
                  <StatusBadge status={item.status} size="sm" />
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-sage-600">Material Type:</span>
                    <span className="font-bold text-charcoal">{item.textileType}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sage-600">Available Quantity:</span>
                    <span className="font-extrabold text-forest-800 text-sm">{item.availableQuantityKg} kg</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sage-600">Condition:</span>
                    <span className="font-medium text-charcoal">{item.condition}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sage-600">Recommended Recovery:</span>
                    <span className="font-bold text-purple-700">{item.recommendedRecovery || 'Direct Reuse'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sage-600">Collection Date:</span>
                    <span className="text-charcoal flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-sage-500" /> {item.collectionDate}
                    </span>
                  </div>
                  {item.classificationReason && (
                    <p className="mt-2 text-[11px] text-sage-700 bg-warmbg p-2 rounded-lg border border-sage-100">
                      Reasoning: {item.classificationReason}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => openRequestModal(item)}
                className="w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors"
              >
                <Layers className="w-4 h-4" /> Request Material
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Request Material Modal */}
      <Modal
        isOpen={!!selectedBatch}
        onClose={() => setSelectedBatch(null)}
        title={`Request Material: ${selectedBatch?.batchId}`}
      >
        <form onSubmit={handleRequestSubmit} className="space-y-4">
          <div className="p-3 bg-warmbg rounded-xl text-xs space-y-1">
            <div><span className="text-sage-600">Material:</span> <span className="font-bold">{selectedBatch?.textileType}</span></div>
            <div><span className="text-sage-600">Wear Condition:</span> <span className="font-bold">{selectedBatch?.condition}</span></div>
            <div>
              <span className="text-sage-600">Currently Available in Batch:</span>{' '}
              <span className="font-bold text-forest-800">{selectedBatch?.availableQuantityKg} kg</span>
            </div>
          </div>

          {reqError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> {reqError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">
              Required Quantity (kg) *
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max={selectedBatch?.availableQuantityKg || 50000}
              required
              value={reqQty}
              onChange={(e) => setReqQty(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
            <span className="text-[11px] text-sage-600 mt-1 block">
              You can request the full batch or any partial quantity up to {selectedBatch?.availableQuantityKg} kg.
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">
              Intended Recovery Purpose *
            </label>
            <textarea
              rows={3}
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Describe specifically how your organization will reuse, donate, repair, upcycle, or recycle this material."
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-sage-100">
            <button
              type="button"
              onClick={() => setSelectedBatch(null)}
              className="px-4 py-2 text-xs font-semibold text-sage-700 hover:underline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Material Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
