import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import { User, Phone, Mail, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { addToast } = useNotification();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authApi.updateProfile({ name, phone });
      updateUser(res.user);
      addToast('Profile updated successfully', 'success');
    } catch (err) {
      addToast(err.message || 'Profile update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm">
        <h1 className="text-2xl font-extrabold text-charcoal">My Account &amp; Profile</h1>
        <p className="text-xs text-sage-700 mt-1">Manage your identity and contact preferences</p>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-200 bg-gray-50 text-gray-500"
              />
            </div>
            <span className="text-[11px] text-sage-500">Email is linked to authentication credentials and cannot be changed.</span>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-warmbg text-xs text-sage-700 flex items-center justify-between">
            <span className="font-semibold">Assigned Role:</span>
            <span className="font-bold text-forest-800 uppercase text-[11px]">{user?.role}</span>
          </div>

          <div className="pt-4 border-t border-sage-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs md:text-sm shadow-sm transition-all disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
