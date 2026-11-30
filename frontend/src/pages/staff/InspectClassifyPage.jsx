import React, { useEffect, useState } from 'react';
import { batchApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import { ClipboardCheck, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, Layers } from 'lucide-react';

export default function InspectClassifyPage({ setActivePage }) {
  const { addToast } = useNotification();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Inspection workbench modal
  const [activeBatch, setActiveBatch] = useState(null);
  const [recommendedMethod, setRecommendedMethod] = useState('Donation');
  const [reason, setReason] = useState('');
  const [overrideNotes, setOverrideNotes] = useState('');
  const [strategyResult, setStrategyResult] = useState(null);
  const [testingStrategy, setTestingStrategy] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchCollectedBatches = async () => {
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
    fetchCollectedBatches();
  }, []);

  const openInspectionModal = async (batch) => {
    setActiveBatch(batch);
    setRecommendedMethod('Donation');
    setReason('');
    setOverrideNotes('');
    setStrategyResult(null);

    // Automatically trigger strategy recommendation test
    setTestingStrategy(true);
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
    } finally {
      setTestingStrategy(false);
    }
  };

  const handleClassifySubmit = async () => {
    if (!activeBatch) return;
    setSubmitting(true);
    try {
      await batchApi.classifyBatch(activeBatch.batchId, {
        recommendedRecovery: recommendedMethod,
        classificationReason: reason,
        notes: overrideNotes.trim(),
      });
      addToast(`Batch ${activeBatch.batchId} classified and published to inventory!`, 'success');
      setActiveBatch(null);
      fetchCollectedBatches();
    } catch (err) {
      addToast(err.message || 'Classification failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal">Inspection &amp; Classification Workbench</h1>
        <p className="text-xs text-sage-700">Inspect verified textile materials and apply rule-based recovery routing</p>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-2xl border border-sage-200 text-center text-xs text-sage-600">
          Loading collected batches awaiting inspection...
        </div>
      ) : batches.length === 0 ? (
        <EmptyState
          title="Inspection Bench is Clear!"
          message="There are no collected batches currently waiting for inspection."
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
                    <span className="font-bold text-forest-800">{b.collectedQuantityKg} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sage-600">Source:</span>
                    <span className="text-sage-800">{b.source}</span>
                  </div>
                  {b.inspectionNotes && (
                    <p className="text-sage-600 italic text-[11px] pt-1">
                      Staff Note: "{b.inspectionNotes}"
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => openInspectionModal(b)}
                className="w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-colors"
              >
                <ClipboardCheck className="w-4 h-4" /> Inspect &amp; Classify
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Classification Modal */}
      <Modal
        isOpen={!!activeBatch}
        onClose={() => setActiveBatch(null)}
        title={`Classify Textile Batch: ${activeBatch?.batchId}`}
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="p-3 bg-warmbg rounded-xl text-xs flex justify-between">
            <div><span className="text-sage-600">Material:</span> <span className="font-bold">{activeBatch?.textileType}</span></div>
            <div><span className="text-sage-600">Condition:</span> <span className="font-bold">{activeBatch?.condition}</span></div>
            <div><span className="text-sage-600">Verified Weight:</span> <span className="font-bold text-forest-800">{activeBatch?.collectedQuantityKg} kg</span></div>
          </div>

          {/* Strategy Pattern Recommendation Box */}
          <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-700" /> Rule-Based Strategy Recommendation
              </span>
              <span className="text-[10px] font-mono text-purple-700 font-semibold">
                {strategyResult?.strategyUsed || 'Rule Strategy'}
              </span>
            </div>

            {testingStrategy ? (
              <p className="text-xs text-purple-800 italic">Evaluating strategy rules...</p>
            ) : strategyResult ? (
              <div>
                <div className="text-sm font-extrabold text-purple-900 mt-1">
                  Recommended: {strategyResult.recommendedMethod}
                </div>
                <p className="text-xs text-purple-950 mt-1 leading-relaxed">
                  {strategyResult.explanation}
                </p>
                {strategyResult.alternativeMethods?.length > 0 && (
                  <div className="text-[11px] text-purple-800 mt-2">
                    Alternative pathways: {strategyResult.alternativeMethods.join(', ')}
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* Classification Selection */}
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">
              Assign Recovery Category *
            </label>
            <select
              value={recommendedMethod}
              onChange={(e) => setRecommendedMethod(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
            >
              <option value="Direct reuse">Direct reuse (Immediate secondary wear)</option>
              <option value="Donation">Donation (Community charity redistribution)</option>
              <option value="Repair">Repair (Garment restoration &amp; mending)</option>
              <option value="Upcycling">Upcycling (Transformation into lifestyle products)</option>
              <option value="Recycling">Recycling (Industrial fiber reclamation)</option>
              <option value="Disposal">Disposal (Controlled disposal with energy recovery)</option>
            </select>
            <span className="text-[11px] text-sage-600 mt-1 block">
              Authorized collection staff can accept or override the rule-based recommendation based on physical inspection.
            </span>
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

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Staff Override Notes (Optional)</label>
            <textarea
              rows={2}
              value={overrideNotes}
              onChange={(e) => setOverrideNotes(e.target.value)}
              placeholder="e.g. Fabric tensile strength is strong enough for heavy bag upcycling despite stains."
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
              {submitting ? 'Publishing...' : 'Publish to Inventory as Available'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
