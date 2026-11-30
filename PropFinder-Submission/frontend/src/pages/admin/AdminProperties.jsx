import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import {
  Building2,
  CheckCircle,
  XCircle,
  Trash2,
  ExternalLink,
  Clock,
  Filter,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AdminProperties = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (statusFilter) query.append('status', statusFilter);
      query.append('page', pagination.page);
      query.append('limit', '20');

      const res = await API.get(`/admin/properties?${query.toString()}`);
      if (res.data.success) {
        setProperties(res.data.properties || []);
        setPagination(res.data.pagination || { total: 0, pages: 1, page: 1 });
      }
    } catch (err) {
      console.error('Failed to load properties for admin:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [statusFilter, pagination.page]);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      const res = await API.put(`/admin/properties/${id}/status`, { status: newStatus });
      if (res.data.success) {
        toast.success(`Property marked as ${newStatus}!`);
        setProperties((prev) =>
          prev.map((p) => (p._id === id ? { ...p, status: newStatus } : p))
        );
      }
    } catch (err) {
      toast.error('Failed to update property status');
    }
  };

  const handleDeleteProperty = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this listing?')) return;

    try {
      const res = await API.delete(`/admin/properties/${id}`);
      if (res.data.success) {
        toast.success('Listing permanently deleted');
        setProperties((prev) => prev.filter((p) => p._id !== id));
      }
    } catch (err) {
      toast.error('Failed to delete property');
    }
  };

  return (
    <DashboardLayout
      title="Property Moderation & Approvals"
      subtitle="Review pending property submissions, verify listings, and take administrative actions."
    >
      {/* Moderation Status Filter Pills */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 mb-6">
        <button
          onClick={() => setStatusFilter('')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            statusFilter === '' ? 'bg-[#1e3a5f] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Listings
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            statusFilter === 'pending'
              ? 'bg-amber-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Pending Review
        </button>
        <button
          onClick={() => setStatusFilter('approved')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            statusFilter === 'approved'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Approved Listings
        </button>
        <button
          onClick={() => setStatusFilter('rejected')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            statusFilter === 'rejected'
              ? 'bg-rose-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Rejected
        </button>
      </div>

      {/* Properties Table */}
      {loading ? (
        <LoadingSpinner text="Retrieving listings for review..." />
      ) : properties.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase">
                <tr>
                  <th className="py-3 px-4">Property</th>
                  <th className="py-3 px-4">Submitting Agent</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {properties.map((prop) => {
                  const img =
                    prop.images && prop.images.length > 0
                      ? prop.images[0].url
                      : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=150&q=80';

                  return (
                    <tr key={prop._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={img}
                            alt={prop.title}
                            className="w-12 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="truncate max-w-xs">
                            <h4 className="font-bold text-slate-900 text-xs truncate">
                              {prop.title}
                            </h4>
                            <p className="text-[10px] text-slate-400 capitalize">
                              {prop.propertyType} • For {prop.listingType}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{prop.agent?.name || 'Agent'}</div>
                        <div className="text-[10px] text-slate-400">{prop.agent?.email}</div>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        PKR {prop.price?.toLocaleString()}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-slate-600">{prop.city}</td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            prop.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : prop.status === 'pending'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {prop.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            to={`/properties/${prop._id}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                            title="Preview Public Page"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>

                          {prop.status !== 'approved' && (
                            <button
                              onClick={() => handleStatusUpdate(prop._id, 'approved')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                              title="Approve Listing"
                            >
                              Approve
                            </button>
                          )}

                          {prop.status !== 'rejected' && (
                            <button
                              onClick={() => handleStatusUpdate(prop._id, 'rejected')}
                              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                              title="Reject Listing"
                            >
                              Reject
                            </button>
                          )}

                          <button
                            onClick={() => handleDeleteProperty(prop._id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                            title="Delete Listing"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No properties found</h3>
          <p className="text-xs text-slate-500 mt-1">
            No properties currently match the selected moderation filter.
          </p>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminProperties;
