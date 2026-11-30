import React, { useState } from 'react';
import { batchApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import {
  Package,
  Calendar,
  MapPin,
  Upload,
  Sparkles,
  Info,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function RegisterBatchPage({ setActivePage, onBatchRegistered }) {
  const { addToast } = useNotification();

  const [textileType, setTextileType] = useState('Cotton');
  const [quantityKg, setQuantityKg] = useState('');
  const [condition, setCondition] = useState('Good condition');
  const [source, setSource] = useState('Household');
  const [collectionAddress, setCollectionAddress] = useState('');
  const [collectionDate, setCollectionDate] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const textileCategories = [
    'Cotton', 'Denim', 'Wool', 'Polyester', 'Silk', 'Linen', 'Mixed fabric', 'Other'
  ];

  const materialConditions = [
    { value: 'Good condition', desc: 'Wearable, clean garments ready for direct reuse or donation' },
    { value: 'Slightly damaged', desc: 'Minor mending required (loose seam, missing button)' },
    { value: 'Heavily damaged', desc: 'Worn, torn, or stained; suitable for upcycling or shredding' },
    { value: 'Fabric scraps', desc: 'Tailoring clippings and textile pattern off-cuts' },
    { value: 'Unusable', desc: 'Severely degraded material requiring industrial recycling' },
  ];

  const sources = [
    'Household', 'Clothing store', 'Garment manufacturer', 'Tailoring unit', 'Other'
  ];

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      addToast('Image exceeds 5MB size limit', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setUploadingImage(true);
    try {
      const res = await batchApi.uploadImage(formData);
      setImageUrl(res.imageUrl);
      addToast('Textile image uploaded successfully', 'success');
    } catch (err) {
      addToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const qty = parseFloat(quantityKg);
    if (isNaN(qty) || qty <= 0) {
      setError('Please enter a valid positive quantity in kg.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        textileType,
        quantityKg: qty,
        condition,
        source,
        collectionAddress: collectionAddress.trim(),
        collectionDate,
        description: description.trim(),
        imageUrl: imageUrl || null
      };

      const res = await batchApi.register(payload);
      addToast(`Batch ${res.batch.batchId} registered successfully!`, 'success');
      if (onBatchRegistered) onBatchRegistered(res.batch.batchId);
      setActivePage('my-donations');
    } catch (err) {
      setError(err.message || 'Failed to register batch. Please verify inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Textile Waste Registration</span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-charcoal mt-1">Register Material Batch</h1>
          <p className="mt-1 text-xs md:text-sm text-sage-800">
            Submit textile materials for collection. Your batch ID will be automatically generated and linked to your profile.
          </p>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Textile Type & Quantity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Textile Category *</label>
              <select
                value={textileType}
                onChange={(e) => setTextileType(e.target.value)}
                className="w-full px-3 py-2.5 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
              >
                {textileCategories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Estimated Quantity (kg) *</label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                max="50000"
                required
                value={quantityKg}
                onChange={(e) => setQuantityKg(e.target.value)}
                placeholder="e.g. 20.0"
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
              <span className="text-[11px] text-sage-600 mt-1 block">Collection staff will verify actual physical weight at pickup.</span>
            </div>
          </div>

          {/* Condition & Source */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Material Condition *</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full px-3 py-2.5 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
              >
                {materialConditions.map((c) => (
                  <option key={c.value} value={c.value}>{c.value}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Origin Source *</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3 py-2.5 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
              >
                {sources.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Collection Address & Date */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-charcoal mb-1">Collection Address *</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-sage-500 absolute left-3 top-3" />
                <textarea
                  rows={2}
                  required
                  value={collectionAddress}
                  onChange={(e) => setCollectionAddress(e.target.value)}
                  placeholder="Full street address, apartment / unit number, city"
                  className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Preferred Collection Date *</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  required
                  value={collectionDate}
                  onChange={(e) => setCollectionDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>
            </div>
          </div>

          {/* Additional Description */}
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Additional Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. 15 summer shirts, 5 denim jeans, all washed and packed in cardboard box."
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          {/* Optional Image Upload */}
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Optional Textile Photo</label>
            <div className="flex items-center gap-4">
              <label className="cursor-pointer px-4 py-2 rounded-xl bg-warmbg hover:bg-sage-100 border border-sage-300 text-xs font-semibold text-charcoal flex items-center gap-2 transition-colors">
                <Upload className="w-4 h-4 text-sage-600" />
                {uploadingImage ? 'Uploading...' : 'Choose Image File'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>
              {imageUrl && (
                <div className="flex items-center gap-2 text-xs text-forest-800 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Photo attached
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-sage-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActivePage('dashboard')}
              className="text-xs font-semibold text-sage-700 hover:underline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs md:text-sm shadow-md transition-all disabled:opacity-50"
            >
              {submitting ? 'Registering...' : 'Register Batch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
