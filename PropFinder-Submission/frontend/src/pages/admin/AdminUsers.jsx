import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import { Users, Trash2, Shield, UserCheck, Mail, Phone, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState(''); // '' (all), 'buyer', 'agent', 'admin'
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (roleFilter) query.append('role', roleFilter);
      query.append('page', pagination.page);
      query.append('limit', '20');

      const res = await API.get(`/admin/users?${query.toString()}`);
      if (res.data.success) {
        setUsers(res.data.users || []);
        setPagination(res.data.pagination || { total: 0, pages: 1, page: 1 });
      }
    } catch (err) {
      console.error('Failed to load registered users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, pagination.page]);

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove user "${name}" and all their properties/data?`)) return;

    try {
      const res = await API.delete(`/admin/users/${id}`);
      if (res.data.success) {
        toast.success(`User ${name} and associated records deleted`);
        setUsers((prev) => prev.filter((u) => u._id !== id));
      }
    } catch (err) {
      toast.error('Failed to remove user account');
    }
  };

  return (
    <DashboardLayout
      title="User & Agent Administration"
      subtitle="Manage registered buyers, certified agents, and system administrator accounts."
    >
      {/* Role Filters */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 mb-6">
        <button
          onClick={() => setRoleFilter('')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            roleFilter === '' ? 'bg-[#1e3a5f] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Accounts
        </button>
        <button
          onClick={() => setRoleFilter('buyer')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            roleFilter === 'buyer' ? 'bg-[#0d9488] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Buyers & Renters
        </button>
        <button
          onClick={() => setRoleFilter('agent')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            roleFilter === 'agent' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Property Agents
        </button>
        <button
          onClick={() => setRoleFilter('admin')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            roleFilter === 'admin' ? 'bg-purple-600 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Administrators
        </button>
      </div>

      {/* Users Table */}
      {loading ? (
        <LoadingSpinner text="Loading user accounts..." />
      ) : users.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase">
                <tr>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Contact Phone</th>
                  <th className="py-3 px-4">Registered Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-full bg-[#1e3a5f] text-white flex items-center justify-center font-bold text-xs shrink-0">
                          {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs">{u.name}</h4>
                          <p className="text-[11px] text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          u.role === 'admin'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : u.role === 'agent'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-teal-50 text-teal-700 border border-teal-200'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-600">
                      {u.phone || '—'}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleDeleteUser(u._id, u.name)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          title="Remove User Account"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No users found</h3>
          <p className="text-xs text-slate-500 mt-1">
            No user accounts currently match the selected role filter.
          </p>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminUsers;
