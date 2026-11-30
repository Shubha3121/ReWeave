import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { organizationApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import { Building2, MapPin, Mail, Phone, User, CheckCircle2 } from 'lucide-react';

export default function OrgProfilePage() {
  const { user } = useAuth();
  const { addToast } = useNotification();
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);

  // Edit State
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState('Donation centre');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [saving, setSaving] = useState(false);

  const orgId = user?.organizationId;

  const fetchProfile = async () => {
    if (!orgId) {
      setLoading(false);
      return;
    }
    try {
      const res = await organizationApi.getProfile(orgId);
      const data = res.organization;
      setOrg(data);
      setOrgName(data.organizationName || '');
      setOrgType(data.organizationType || 'Donation centre');
      setAddress(data.address || '');
      setPhone(data.contactDetails?.phone || '');
      setContactPerson(data.contactDetails?.contactPerson || '');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [orgId]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!orgId) return;

    setSaving(true);
    try {
      await organizationApi.updateProfile(orgId, {
        organizationName: orgName,
        organizationType: orgType,
        address,
        contactDetails: {
          email: org?.contactDetails?.email || user?.email,
          phone,
          contactPerson,
        },
      });
      addToast('Organization profile updated successfully', 'success');
      fetchProfile();
    } catch (err) {
      addToast(err.message || 'Update failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl p-6 md:p-8 border border-sage-200 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-sage-100">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-forest-800">Organization Settings</span>
            <h1 className="text-2xl font-extrabold text-charcoal mt-1">Profile &amp; Verification</h1>
          </div>
          {org && <StatusBadge status={org.verificationStatus} />}
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-sage-600">Loading organization profile...</div>
        ) : !org ? (
          <div className="py-8 text-center text-xs text-sage-600">No linked organization found.</div>
        ) : (
          <form onSubmit={handleSave} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Organization Name</label>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Organization Type</label>
                <select
                  value={orgType}
                  onChange={(e) => setOrgType(e.target.value)}
                  className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
                >
                  <option value="Donation centre">Donation centre</option>
                  <option value="Repair unit">Repair unit</option>
                  <option value="Upcycling workshop">Upcycling workshop</option>
                  <option value="Recycling facility">Recycling facility</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Contact Person</label>
                <input
                  type="text"
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Physical Address</label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>

            <div className="pt-4 border-t border-sage-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs md:text-sm shadow-sm transition-all disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Update Organization Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
