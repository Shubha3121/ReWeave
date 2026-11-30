import React, { useEffect, useState } from 'react';
import { batchApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { Package, Search, Filter, Edit3, Trash2, Eye, PlusCircle } from 'lucide-react';

export default function MyDonationsPage({ setActivePage, onSelectBatch }) {
  const { addToast } = useNotification();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Edit Modal State
  const [editingBatch, setEditingBatch] = useState(null);
  const [editQty, setEditQty] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Cancel Confirmation Modal State
  const [cancellingBatchId, setCancellingBatchId] = useState(null);

  const fetchDonations = async () => {
    try {
      const res = await batchApi.getMyDonations();
      setBatches(res.batches || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const handleEditClick = (batch) => {
    setEditingBatch(batch);
    setEditQty(batch.quantityKg);
    setEditAddress(batch.collectionAddress);
    setEditDesc(batch.description || '');
  };

  const handleSaveEdit = async () => {
    if (!editingBatch) return;
    setSavingEdit(true);
    try {
      await batchApi.updateBatch(editingBatch.batchId, {
        quantityKg: parseFloat(editQty),
        collectionAddress: editAddress,
        description: editDesc,
      });
      addToast('Batch details updated successfully', 'success');
      setEditingBatch(null);
      fetchDonations();
    } catch (err) {
      addToast(err.message || 'Update failed', 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancellingBatchId) return;
    try {
      await batchApi.cancelBatch(cancellingBatchId);
      addToast('Batch registration cancelled', 'info');
      setCancellingBatchId(null);
      fetchDonations();
    } catch (err) {
      addToast(err.message || 'Cancellation failed', 'error');
    }
  };

  const filtered = batches.filter((b) => {
    const matchesSearch =
      b.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.textileType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.finalDestination && b.finalDestination.toLowerCase().includes(searchTerm.toLowerCase()));
    
    let matchesStatus = true;
    if (statusFilter === 'Available') {
      matchesStatus = b.status === 'Available' || b.status === 'Registered';
    } else if (statusFilter === 'Booked') {
      matchesStatus = b.status === 'Booked' || b.status === 'Collection Pending';
    } else if (statusFilter === 'Recovered') {
      matchesStatus = b.status === 'Recovered' || b.status === 'Collected';
    } else if (statusFilter !== 'All') {
      matchesStatus = b.status === statusFilter;
    }
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal">My Donated Batches</h1>
          <p className="text-xs text-sage-700">Track and manage your registered textile waste donations</p>
        </div>
        <button
          onClick={() => setActivePage('register-batch')}
          className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs md:text-sm shadow-sm transition-all flex items-center gap-2 self-start"
        >
          <PlusCircle className="w-4 h-4" /> Register New Batch
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-sage-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Batch ID, type, destination..."
            className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-lg border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-sage-600" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs md:text-sm rounded-lg border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available (Registered)</option>
            <option value="Booked">Booked (Scheduled)</option>
            <option value="Recovered">Recovered (Picked Up)</option>
          </select>
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-2xl border border-sage-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-sage-600">Loading donation batches...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No donation batches found"
              message="You haven't registered any batches matching your filter."
              action={
                <button
                  onClick={() => setActivePage('register-batch')}
                  className="px-4 py-2 rounded-xl bg-forest-800 text-white font-bold text-xs"
                >
                  Register First Batch
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-200 bg-warmbg text-sage-800 uppercase text-[10px] font-bold">
                  <th className="p-3.5">Batch ID</th>
                  <th className="p-3.5">Textile Type</th>
                  <th className="p-3.5">Registered / Verified</th>
                  <th className="p-3.5">Condition</th>
                  <th className="p-3.5">Collection Date</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Recovery Destination</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {filtered.map((b) => {
                  const canEditOrCancel = ['Registered', 'Collection Pending'].includes(b.status);
                  return (
                    <tr key={b.batchId} className="hover:bg-warmbg/40 transition-colors">
                      <td className="p-3.5 font-mono font-bold text-forest-900">{b.batchId}</td>
                      <td className="p-3.5 font-semibold">{b.textileType}</td>
                      <td className="p-3.5">
                        <span className="font-bold">{b.quantityKg} kg</span>
                        {b.collectedQuantityKg > 0 && (
                          <span className="text-sage-600 ml-1">({b.collectedQuantityKg} kg verified)</span>
                        )}
                      </td>
                      <td className="p-3.5 text-sage-700">{b.condition}</td>
                      <td className="p-3.5 text-sage-700">{b.collectionDate}</td>
                      <td className="p-3.5"><StatusBadge status={b.status} size="sm" /></td>
                      <td className="p-3.5 text-sage-800 max-w-xs truncate">
                        {b.finalDestination || <span className="text-gray-400 italic">In pipeline</span>}
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              if (onSelectBatch) onSelectBatch(b.batchId);
                              setActivePage('track-donation');
                            }}
                            className="p-1 text-forest-800 hover:bg-forest-50 rounded"
                            title="Track Batch Lifecycle"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {canEditOrCancel && (
                            <>
                              <button
                                onClick={() => handleEditClick(b)}
                                className="p-1 text-blue-700 hover:bg-blue-50 rounded"
                                title="Edit Submission"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setCancellingBatchId(b.batchId)}
                                className="p-1 text-red-600 hover:bg-red-50 rounded"
                                title="Cancel Submission"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Submission Modal */}
      <Modal
        isOpen={!!editingBatch}
        onClose={() => setEditingBatch(null)}
        title={`Edit Batch ${editingBatch?.batchId}`}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Quantity (kg)</label>
            <input
              type="number"
              step="0.1"
              value={editQty}
              onChange={(e) => setEditQty(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Collection Address</label>
            <textarea
              rows={2}
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Description</label>
            <textarea
              rows={2}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setEditingBatch(null)}
              className="px-4 py-2 text-xs font-semibold text-sage-700 hover:underline"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={savingEdit}
              className="px-5 py-2 rounded-xl bg-forest-800 text-white font-bold text-xs"
            >
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={!!cancellingBatchId}
        onClose={() => setCancellingBatchId(null)}
        title="Confirm Cancellation"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-xs md:text-sm">
          <p className="text-sage-800">
            Are you sure you want to cancel the collection for batch <span className="font-mono font-bold">{cancellingBatchId}</span>? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setCancellingBatchId(null)}
              className="px-4 py-2 text-xs font-semibold text-sage-700 hover:underline"
            >
              Keep Batch
            </button>
            <button
              onClick={handleCancelConfirm}
              className="px-5 py-2 rounded-xl bg-red-600 text-white font-bold text-xs"
            >
              Confirm Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
