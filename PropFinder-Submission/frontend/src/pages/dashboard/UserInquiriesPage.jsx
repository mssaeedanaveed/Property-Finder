import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import { MessageSquare, ArrowUpRight, Building2, Calendar, Phone, Mail } from 'lucide-react';

const UserInquiriesPage = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInquiries = async () => {
      setLoading(true);
      try {
        const res = await API.get('/inquiries/user');
        if (res.data.success) {
          setInquiries(res.data.inquiries || []);
        }
      } catch (err) {
        console.error('Failed to load user inquiries:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, []);

  return (
    <DashboardLayout
      title="Submitted Inquiries"
      subtitle="Track messages and viewing requests sent to property agents."
    >
      {loading ? (
        <LoadingSpinner text="Fetching your submitted inquiries..." />
      ) : inquiries.length > 0 ? (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div
              key={inq._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-[#0d9488]" />
                  <span className="font-bold text-sm text-slate-900">
                    {inq.property?.title || 'Property Listing'}
                  </span>
                </div>
                <div className="flex items-center space-x-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      inq.status === 'responded'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : inq.status === 'read'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}
                  >
                    Status: {inq.status}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(inq.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="py-3 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl my-3 border border-slate-100 font-sans leading-relaxed">
                <span className="font-semibold text-slate-700 block mb-1">Your Message:</span>
                "{inq.message}"
              </div>

              {inq.property && (
                <div className="flex justify-end pt-1">
                  <Link
                    to={`/properties/${inq.property._id}`}
                    className="inline-flex items-center space-x-1 text-xs font-semibold text-[#0d9488] hover:underline"
                  >
                    <span>View Property Details</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Inquiries Submitted</h3>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            Whenever you inquire about a property, your questions and status updates appear here.
          </p>
          <Link
            to="/properties"
            className="px-4 py-2 bg-[#0d9488] text-white text-xs font-semibold rounded-xl shadow-xs"
          >
            Explore Properties
          </Link>
        </div>
      )}
    </DashboardLayout>
  );
};

export default UserInquiriesPage;
