import React, { useEffect, useState } from 'react';
import { authApi } from '../../api';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { Users, Search, Filter, ShieldCheck, UserCheck, UserX } from 'lucide-react';

export default function UserManagementPage() {
  const { addToast } = useNotification();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await authApi.listUsers(roleFilter);
      setUsers(res.users || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await authApi.updateUserRole(userId, newRole);
      addToast(`User role updated to ${newRole}`, 'success');
      fetchUsers();
    } catch (err) {
      addToast(err.message || 'Failed to update role', 'error');
    }
  };

  const handleToggleStatus = async (userId, currentActive) => {
    try {
      await authApi.toggleUserStatus(userId, !currentActive);
      addToast(`User account ${!currentActive ? 'activated' : 'deactivated'}`, 'info');
      fetchUsers();
    } catch (err) {
      addToast(err.message || 'Failed to update status', 'error');
    }
  };

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal">User Directory &amp; Governance</h1>
          <p className="text-xs text-sage-700">Manage registered users, grant administrative privileges, and toggle active status</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-sage-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email..."
            className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-lg border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-sage-600" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs md:text-sm rounded-lg border border-sage-300 bg-white focus:outline-none focus:ring-2 focus:ring-forest-800"
          >
            <option value="all">All Roles</option>
            <option value="donor">Donors</option>
            <option value="organization">Recovery Organizations</option>
            <option value="collection_staff">Collection Staff</option>
            <option value="admin">Administrators</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-sage-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-sage-600">Loading user accounts...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8">
            <EmptyState title="No users found" message="No user accounts match the current filter." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sage-200 bg-warmbg text-sage-800 uppercase text-[10px] font-bold">
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Phone</th>
                  <th className="p-3.5">Current Role</th>
                  <th className="p-3.5">Account Status</th>
                  <th className="p-3.5">Created Date</th>
                  <th className="p-3.5 text-right">Role Assignment</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sage-100 text-charcoal">
                {filtered.map((u) => (
                  <tr key={u.userId} className="hover:bg-warmbg/40 transition-colors">
                    <td className="p-3.5 font-bold text-forest-900">{u.name}</td>
                    <td className="p-3.5 text-sage-800">{u.email}</td>
                    <td className="p-3.5 text-sage-600">{u.phone || 'N/A'}</td>
                    <td className="p-3.5">
                      <span className="font-semibold uppercase text-[10px] px-2 py-0.5 rounded-full bg-sage-100 text-sage-800">
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="p-3.5 text-sage-600">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="p-3.5 text-right">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.userId, e.target.value)}
                        className="px-2 py-1 text-xs rounded border border-sage-300 bg-white focus:outline-none"
                      >
                        <option value="donor">Donor</option>
                        <option value="organization">Organization</option>
                        <option value="collection_staff">Collection Staff</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleToggleStatus(u.userId, u.isActive)}
                        className={`text-xs font-semibold hover:underline ${
                          u.isActive ? 'text-red-600' : 'text-emerald-700'
                        }`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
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
