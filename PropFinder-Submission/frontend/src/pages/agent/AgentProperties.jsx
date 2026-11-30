import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import {
  Building2,
  PlusCircle,
  Edit3,
  Trash2,
  ExternalLink,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AgentProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(''); // '' (all), 'approved', 'pending', 'rejected'
  const [deleteModalId, setDeleteModalId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const url = statusFilter
        ? `/properties/agent/my-properties?status=${statusFilter}`
        : '/properties/agent/my-properties';
      const res = await API.get(url);
      if (res.data.success) {
        setProperties(res.data.properties || []);
      }
    } catch (err) {
      console.error('Failed to load agent listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, [statusFilter]);

  const handleDeleteConfirm = async () => {
    if (!deleteModalId) return;
    setDeleting(true);
    try {
      await API.delete(`/properties/${deleteModalId}`);
      toast.success('Property listing deleted successfully');
      setProperties((prev) => prev.filter((p) => p._id !== deleteModalId));
      setDeleteModalId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete property');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="My Property Portfolio"
      subtitle="Manage your published units, review pending approvals, and update pricing."
      actions={
        <Link
          to="/agent/properties/new"
          className="flex items-center space-x-1.5 px-4 py-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold rounded-xl shadow-xs transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Property</span>
        </Link>
      }
    >
      {/* Status Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 mb-6">
        <button
          onClick={() => setStatusFilter('')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            statusFilter === ''
              ? 'bg-[#1e3a5f] text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Listings
        </button>
        <button
          onClick={() => setStatusFilter('approved')}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
            statusFilter === 'approved'
              ? 'bg-emerald-600 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Approved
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

      {/* Property List Table */}
      {loading ? (
        <LoadingSpinner text="Loading your listings..." />
      ) : properties.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase">
                <tr>
                  <th className="py-3 px-4">Listing</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {properties.map((property) => {
                  const img =
                    property.images && property.images.length > 0
                      ? property.images[0].url
                      : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=150&q=80';

                  return (
                    <tr key={property._id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={img}
                            alt={property.title}
                            className="w-14 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                          />
                          <div className="truncate max-w-xs">
                            <h4 className="font-bold text-slate-900 text-xs truncate">
                              {property.title}
                            </h4>
                            <p className="text-[11px] text-slate-400 flex items-center mt-0.5">
                              <MapPin className="w-3 h-3 text-[#0d9488] mr-1 shrink-0" />
                              <span className="truncate">{property.city}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 capitalize font-medium">
                        <span className="capitalize">{property.propertyType}</span> ({property.listingType})
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        PKR {property.price?.toLocaleString()}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            property.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : property.status === 'pending'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {property.status === 'approved' && <CheckCircle className="w-3 h-3 mr-0.5" />}
                          {property.status === 'pending' && <Clock className="w-3 h-3 mr-0.5" />}
                          {property.status === 'rejected' && <XCircle className="w-3 h-3 mr-0.5" />}
                          <span>{property.status}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                        {new Date(property.createdAt).toLocaleDateString()}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {property.status === 'approved' && (
                            <Link
                              to={`/properties/${property._id}`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-[#0d9488] hover:bg-slate-100 transition"
                              title="View Public Page"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                          )}

                          <Link
                            to={`/agent/properties/edit/${property._id}`}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition"
                            title="Edit Listing"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>

                          <button
                            onClick={() => setDeleteModalId(property._id)}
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
          <h3 className="text-base font-bold text-slate-800">No properties in this category</h3>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            Get started by publishing your first property listing.
          </p>
          <Link
            to="/agent/properties/new"
            className="px-4 py-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold rounded-xl shadow-xs"
          >
            Publish New Property
          </Link>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 border border-slate-100">
            <h3 className="text-base font-bold text-slate-900 mb-2">Delete Property Listing?</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Are you sure you want to permanently delete this listing? All uploaded photos, inquiries, and bookmarks associated with this property will be removed.
            </p>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setDeleteModalId(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-xs"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AgentProperties;
