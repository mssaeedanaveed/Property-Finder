import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import {
  MessageSquare,
  CheckCircle,
  Clock,
  Phone,
  Mail,
  Building2,
  Calendar,
} from 'lucide-react';
import toast from 'react-hot-toast';

const AgentInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await API.get('/inquiries/agent');
      if (res.data.success) {
        setInquiries(res.data.inquiries || []);
      }
    } catch (err) {
      console.error('Failed to load agent inquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await API.put(`/inquiries/${id}/status`, { status: newStatus });
      if (res.data.success) {
        toast.success(`Inquiry marked as ${newStatus}`);
        setInquiries((prev) =>
          prev.map((inq) => (inq._id === id ? { ...inq, status: newStatus } : inq))
        );
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <DashboardLayout
      title="Client Inquiries & Viewing Leads"
      subtitle="Respond to prospective buyers and renters interested in your property listings."
    >
      {loading ? (
        <LoadingSpinner text="Fetching received client inquiries..." />
      ) : inquiries.length > 0 ? (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div
              key={inq._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{inq.name}</h3>
                  <div className="flex items-center space-x-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center">
                      <Phone className="w-3 h-3 text-[#0d9488] mr-1" />
                      <a href={`tel:${inq.phone}`} className="hover:underline">{inq.phone}</a>
                    </span>
                    <span>•</span>
                    <span className="flex items-center">
                      <Mail className="w-3 h-3 text-[#0d9488] mr-1" />
                      <a href={`mailto:${inq.email}`} className="hover:underline">{inq.email}</a>
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      inq.status === 'responded'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : inq.status === 'read'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    {inq.status}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(inq.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Property Reference */}
              {inq.property && (
                <div className="flex items-center space-x-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <Building2 className="w-4 h-4 text-[#1e3a5f]" />
                  <span>Referenced Property: <strong>{inq.property.title}</strong></span>
                  {inq.property.price && (
                    <span className="text-teal-700 font-bold ml-auto">
                      PKR {inq.property.price.toLocaleString()}
                    </span>
                  )}
                </div>
              )}

              {/* Inquiry Message */}
              <div className="text-xs text-slate-700 leading-relaxed bg-white border border-slate-200 p-3.5 rounded-xl">
                <span className="font-bold block text-slate-800 mb-1">Message from Buyer:</span>
                "{inq.message}"
              </div>

              {/* Status Action Buttons */}
              <div className="flex items-center justify-end space-x-2 pt-2">
                {inq.status !== 'read' && inq.status !== 'responded' && (
                  <button
                    onClick={() => handleUpdateStatus(inq._id, 'read')}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition"
                  >
                    Mark as Read
                  </button>
                )}
                {inq.status !== 'responded' && (
                  <button
                    onClick={() => handleUpdateStatus(inq._id, 'responded')}
                    className="px-3 py-1.5 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-lg shadow-xs transition"
                  >
                    Mark as Responded
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Inquiries Received</h3>
          <p className="text-xs text-slate-500 mt-1">
            When buyers or renters inquire about your listings, their messages will appear here.
          </p>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AgentInquiries;
