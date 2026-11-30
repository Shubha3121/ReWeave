import React, { useEffect, useState } from 'react';
import { categoryApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import Modal from '../../components/Modal';
import { BookmarkPlus, PlusCircle, Edit3, Trash2 } from 'lucide-react';

export default function CategoryManagementPage() {
  const { addToast } = useNotification();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catName, setCatName] = useState('');
  const [desc, setDesc] = useState('');
  const [score, setScore] = useState(7);
  const [commonUses, setCommonUses] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await categoryApi.listCategories();
      setCategories(res.categories || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAddModal = () => {
    setEditingCat(null);
    setCatName('');
    setDesc('');
    setScore(7);
    setCommonUses('');
    setShowModal(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setCatName(cat.categoryName);
    setDesc(cat.description);
    setScore(cat.recyclabilityScore || 7);
    setCommonUses(cat.commonUses || '');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingCat) {
        await categoryApi.updateCategory(editingCat.categoryId, {
          categoryName: catName,
          description: desc,
          recyclabilityScore: parseInt(score),
          commonUses,
        });
        addToast('Category updated successfully', 'success');
      } else {
        await categoryApi.addCategory({
          categoryName: catName,
          description: desc,
          recyclabilityScore: parseInt(score),
          commonUses,
        });
        addToast('New category added', 'success');
      }
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      addToast(err.message || 'Operation failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (catId) => {
    try {
      await categoryApi.deleteCategory(catId);
      addToast('Category deactivated', 'info');
      fetchCategories();
    } catch (err) {
      addToast(err.message || 'Failed to deactivate', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal">Textile Categories &amp; Fibers</h1>
          <p className="text-xs text-sage-700">Manage classification parameters, recyclability scoring, and circular use metadata</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm flex items-center gap-2 self-start"
        >
          <PlusCircle className="w-4 h-4" /> Add New Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {categories.map((cat) => (
          <div key={cat.categoryId} className="bg-white p-6 rounded-2xl border border-sage-200 shadow-sm flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-sage-100">
                <span className="font-extrabold text-base text-charcoal">{cat.categoryName}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-forest-100 text-forest-800">
                  Score: {cat.recyclabilityScore}/10
                </span>
              </div>
              <p className="mt-3 text-xs text-sage-700 leading-relaxed">{cat.description}</p>
              {cat.commonUses && (
                <div className="mt-3 p-2 rounded-lg bg-warmbg border border-sage-100 text-[11px] text-sage-800">
                  <span className="font-bold text-forest-900 block">Common Uses:</span>
                  {cat.commonUses}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-sage-100 flex items-center justify-end gap-2">
              <button
                onClick={() => openEditModal(cat)}
                className="p-1.5 text-blue-700 hover:bg-blue-50 rounded"
                title="Edit Category"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(cat.categoryId)}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                title="Deactivate Category"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingCat ? `Edit Category: ${editingCat.categoryName}` : 'Add New Textile Category'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Category Name *</label>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g. Bamboo Fiber"
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Recyclability Score (1-10) *</label>
            <input
              type="number"
              min="1"
              max="10"
              required
              value={score}
              onChange={(e) => setScore(e.target.value)}
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Description</label>
            <textarea
              rows={2}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Fiber properties, recyclability potential..."
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Common Circular Uses</label>
            <textarea
              rows={2}
              value={commonUses}
              onChange={(e) => setCommonUses(e.target.value)}
              placeholder="e.g. Yarn re-spinning, stuffing, insulation..."
              className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-sage-100">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-xs font-semibold text-sage-700 hover:underline"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
