import React, { useState, useEffect } from 'react';
import { Send, CheckCircle, Mail, Phone, User, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import toast from 'react-hot-toast';

const InquiryForm = ({ propertyId, agent }) => {
  const { user, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: 'Hello, I am interested in this listing and would like to arrange a viewing or request more information.',
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      }));
    }
  }, [user, isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      toast.error('Please complete all required fields');
      return;
    }

    setLoading(true);
    try {
      await API.post('/inquiries', {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        propertyId,
      });

      toast.success('Your inquiry has been sent to the agent!');
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit inquiry');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-teal-50 border border-teal-200 rounded-2xl p-6 text-center space-y-3">
        <CheckCircle className="w-12 h-12 text-[#0d9488] mx-auto" />
        <h3 className="text-base font-bold text-slate-900">Inquiry Received!</h3>
        <p className="text-xs text-slate-600">
          The property agent has received your details and message. They will reach out to you shortly via phone or email.
        </p>
        <button
          onClick={() => setSubmitted(false)}
          className="text-xs text-[#0d9488] font-semibold hover:underline pt-2"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6">
      <h3 className="text-base font-bold text-slate-900 mb-1">Contact Property Agent</h3>
      <p className="text-xs text-slate-500 mb-4">
        Directly send an inquiry for this property.
      </p>

      {agent && (
        <div className="flex items-center space-x-3 mb-5 p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="w-10 h-10 rounded-full bg-[#1e3a5f] text-white flex items-center justify-center font-bold text-sm">
            {agent.name ? agent.name.charAt(0).toUpperCase() : 'A'}
          </div>
          <div className="text-left flex-1">
            <h4 className="text-xs font-bold text-slate-800">{agent.name || 'Verified Agent'}</h4>
            <p className="text-[11px] text-teal-600 font-medium">Licensed Property Agent</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
          <div className="relative">
            <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              placeholder="Your name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
          <div className="relative">
            <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
          <div className="relative">
            <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              required
              placeholder="+92 300 1234567"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Your Message *</label>
          <div className="relative">
            <MessageSquare className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <textarea
              rows={3}
              required
              placeholder="Write your inquiry..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:outline-none"
            ></textarea>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 bg-[#0d9488] hover:bg-[#0f766e] text-white font-semibold text-xs rounded-xl shadow-xs transition disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{loading ? 'Submitting...' : 'Send Inquiry to Agent'}</span>
        </button>
      </form>
    </div>
  );
};

export default InquiryForm;
