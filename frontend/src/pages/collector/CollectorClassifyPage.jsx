import React, { useEffect, useState } from 'react';
import { batchApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { ClipboardCheck, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

export default function CollectorClassifyPage({ setActivePage, onSelectBatchForRecovery }) {
  const { addToast } = useNotification();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Classification Modal
  const [activeBatch, setActiveBatch] = useState(null);
  const [recommendedMethod, setRecommendedMethod] = useState('Donation');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [strategyResult, setStrategyResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchBatches = async () => {
    try {
      const res = await batchApi.getAllBatches();
      const collected = (res.batches || []).filter((b) => b.status === 'Collected');
      setBatches(collected);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const openClassifyModal = async (batch) => {
    setActiveBatch(batch);
    setRecommendedMethod('Donation');
    setReason('');
    setNotes('');
    setStrategyResult(null);

    // Call rule-based strategy recommendation
    try {
      const res = await batchApi.getRecommendation(batch.batchId, {
        textileType: batch.textileType,
        condition: batch.condition,
        quantityKg: batch.collectedQuantityKg || batch.quantityKg,
      });
      const rec = res.recommendation;
      setStrategyResult(rec);
      setRecommendedMethod(rec.recommendedMethod);
      setReason(rec.explanation);
    } catch (err) {
      console.error(err);
    }
  };

  const handleClassifySubmit = async () => {
    if (!activeBatch) return;
    setSubmitting(true);
    try {
      await batchApi.classifyBatch(activeBatch.batchId, {
        recommendedRecovery: recommendedMethod,
        classificationReason: reason,
        notes: notes.trim(),
      });
      addToast(`Batch ${activeBatch.batchId} classified for ${recommendedMethod}!`, 'success');
      const finishedId = activeBatch.batchId;
      setActiveBatch(null);
      fetchBatches();
      if (onSelectBatchForRecovery) onSelectBatchForRecovery(finishedId);
    } catch (err) {
      addToast(err.message || 'Classification failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal">Inspect &amp; Classify Materials</h1>
        <p className="text-xs text-sage-700">Apply rule-based recommendations to route collected textiles into suitable circular pathways</p>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-2xl border border-sage-200 text-center text-xs text-sage-600">
          Loading batches awaiting inspection...
        </div>
      ) : batches.length === 0 ? (
        <EmptyState
          title="No Batches Awaiting Inspection"
          message="All collected materials have been inspected and classified."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.map((b) => (
            <div key={b.batchId} className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-sage-100">
                  <span className="font-mono font-bold text-sm text-forest-900">{b.batchId}</span>
                  <StatusBadge status={b.status} size="sm" />
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-sage-600">Textile Type:</span>
                    <span className="font-bold text-charcoal">{b.textileType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage-600">Condition:</span>
                    <span className="font-semibold text-charcoal">{b.condition}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage-600">Verified Quantity:</span>
                    <span className="font-bold text-forest-800 text-sm">{b.collectedQuantityKg} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage-600">Source:</span>
                    <span className="text-sage-700">{b.source}</span>
                  </div>
                  {b.inspectionNotes && (
                    <p className="text-sage-600 italic text-[11px] pt-1">
                      Staff Note: "{b.inspectionNotes}"
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => openClassifyModal(b)}
                className="w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors"
              >
                <ClipboardCheck className="w-4 h-4" /> Inspect &amp; Classify
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Classify Modal */}
      <Modal
        isOpen={!!activeBatch}
        onClose={() => setActiveBatch(null)}
        title={`Classify Material: ${activeBatch?.batchId}`}
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="p-3 bg-warmbg rounded-xl text-xs flex justify-between">
            <div><span className="text-sage-600">Material:</span> <span className="font-bold">{activeBatch?.textileType}</span></div>
            <div><span className="text-sage-600">Condition:</span> <span className="font-bold">{activeBatch?.condition}</span></div>
            <div><span className="text-sage-600">Verified Weight:</span> <span className="font-bold text-forest-800">{activeBatch?.collectedQuantityKg} kg</span></div>
          </div>

          {/* Strategy Recommendation */}
          <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-700" /> Rule-Based Strategy Recommendation
              </span>
              <span className="text-[10px] font-mono text-purple-700">{strategyResult?.strategyUsed}</span>
            </div>
            {strategyResult && (
              <>
                <div className="text-sm font-extrabold text-purple-900">
                  Recommended: {strategyResult.recommendedMethod}
                </div>
                <p className="text-xs text-purple-950 leading-relaxed">
                  {strategyResult.explanation}
                </p>
              </>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Assign Recovery Pathway *</label>
            <select
              value={recommendedMethod}
              onChange={(e) => setRecommendedMethod(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
            >
              <option value="Direct reuse">Direct reuse (Immediate secondary wear)</option>
              <option value="Donation">Donation (Charitable redistribution to communities)</option>
              <option value="Repair">Repair (Mending, seam restitching, zipper replacement)</option>
              <option value="Upcycling">Upcycling (Transformation into accessories, bags, quilts)</option>
              <option value="Recycling">Recycling (Industrial fiber shredding &amp; reclaim)</option>
              <option value="Disposal">Disposal (Controlled disposal with energy recovery)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Classification Explanation</label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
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
              onClick={handleClassifySubmit}
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
            >
              {submitting ? 'Classifying...' : 'Confirm Classification'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
