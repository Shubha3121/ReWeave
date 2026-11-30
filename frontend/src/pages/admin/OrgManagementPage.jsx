import React, { useEffect, useState } from 'react';
import { organizationApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { Building2, CheckCircle2, XCircle, Filter, Search } from 'lucide-react';

export default function OrgManagementPage() {
  const { addToast } = useNotification();
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const fetchOrgs = async () => {
    try {
      const res = await organizationApi.listOrganizations(statusFilter !== 'All' ? statusFilter : '');
      setOrgs(res.organizations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrgs();
  }, [statusFilter]);

  const handleVerify = async (orgId, status) => {
    try {
      await organizationApi.verifyOrganization(orgId, status);
      addToast(`Organization status updated to '${status}'`, 'success');
      fetchOrgs();
    } catch (err) {
      addToast(err.message || 'Action failed', 'error');
    }
  };

  const filtered = orgs.filter((o) =>
    o.organizationName.toLowerCase().includes(search.toLowerCase()) ||
    o.organizationType.toLowerCase().includes(search.toLowerCase()) ||
    (o.address && o.address.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal">Recovery Partner Organizations</h1>
        <p className="text-xs text-sage-700">Verify and monitor donation centres, repair studios, upcycling units, and recycling plants</p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-sage-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search organizations..."
            className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-lg border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-sage-600" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs md:text-sm rounded-lg border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
          >
            <option value="All">All Verification Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Verified">Verified</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-sage-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-sage-600">Loading organizations...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState title="No organizations found" message="No registered recovery partners match your query." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-200 bg-warmbg text-sage-800 uppercase text-[10px] font-bold">
                  <th className="p-3.5">Organization ID</th>
                  <th className="p-3.5">Organization Name</th>
                  <th className="p-3.5">Pathway Type</th>
                  <th className="p-3.5">Location</th>
                  <th className="p-3.5">Contact Person</th>
                  <th className="p-3.5">Verification</th>
                  <th className="p-3.5 text-right">Approval Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {filtered.map((org) => (
                  <tr key={org.organizationId} className="hover:bg-warmbg/40 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-forest-900">{org.organizationId}</td>
                    <td className="p-3.5 font-bold text-charcoal">{org.organizationName}</td>
                    <td className="p-3.5 font-medium">{org.organizationType}</td>
                    <td className="p-3.5 text-sage-700 max-w-xs truncate">{org.address}</td>
                    <td className="p-3.5 text-sage-800">
                      <div>{org.contactDetails?.contactPerson || 'N/A'}</div>
                      <div className="text-[10px] text-sage-500">{org.contactDetails?.email}</div>
                    </td>
                    <td className="p-3.5"><StatusBadge status={org.verificationStatus} size="sm" /></td>
                    <td className="p-3.5 text-right">
                      {org.verificationStatus !== 'Verified' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleVerify(org.organizationId, 'Verified')}
                            className="px-2.5 py-1 rounded bg-forest-800 hover:bg-forest-900 text-white font-bold text-[11px] shadow-sm flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                          </button>
                          <button
                            onClick={() => handleVerify(org.organizationId, 'Rejected')}
                            className="px-2.5 py-1 rounded bg-red-100 hover:bg-red-200 text-red-800 font-bold text-[11px]"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-emerald-700 font-semibold">Verified Partner</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
