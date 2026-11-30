import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import {
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  MessageSquare,
  PlusCircle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const AgentDashboard = () => {
  const [properties, setProperties] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAgentData = async () => {
      setLoading(true);
      try {
        const [propRes, inqRes] = await Promise.all([
          API.get('/properties/agent/my-properties'),
          API.get('/inquiries/agent'),
        ]);

        if (propRes.data.success) {
          setProperties(propRes.data.properties || []);
        }
        if (inqRes.data.success) {
          setInquiries(inqRes.data.inquiries || []);
        }
      } catch (err) {
        console.error('Failed to load agent dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAgentData();
  }, []);

  const total = properties.length;
  const approved = properties.filter((p) => p.status === 'approved').length;
  const pending = properties.filter((p) => p.status === 'pending').length;
  const rejected = properties.filter((p) => p.status === 'rejected').length;

  const chartData = [
    { name: 'Approved', value: approved, color: '#0d9488' },
    { name: 'Pending Review', value: pending, color: '#f59e0b' },
    { name: 'Rejected', value: rejected, color: '#f43f5e' },
  ].filter((item) => item.value > 0);

  return (
    <DashboardLayout
      title="Agent Operations Hub"
      subtitle="Monitor your published listings, approval pipeline, and incoming inquiries."
      actions={
        <Link
          to="/agent/properties/new"
          className="flex items-center space-x-1.5 px-4 py-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold rounded-xl shadow-xs transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Publish New Property</span>
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner text="Compiling agent statistics..." />
      ) : (
        <div className="space-y-8">
          {/* Key Metric Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatsCard
              title="Total Listings"
              value={total}
              icon={Building2}
              color="navy"
            />
            <StatsCard
              title="Approved"
              value={approved}
              icon={CheckCircle2}
              color="teal"
            />
            <StatsCard
              title="Pending Approval"
              value={pending}
              icon={Clock}
              color="amber"
            />
            <StatsCard
              title="Rejected"
              value={rejected}
              icon={XCircle}
              color="red"
            />
            <StatsCard
              title="Inquiries"
              value={inquiries.length}
              icon={MessageSquare}
              color="blue"
            />
          </div>

          {/* Listings Distribution Chart & Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pie Chart */}
            <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">Listings Status</h3>
                <p className="text-xs text-slate-400">Approval pipeline breakdown</p>
              </div>

              <div className="h-56 w-full my-3 flex items-center justify-center">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-xs text-slate-400">No listings to graph yet</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Approval Rate</span>
                <span className="font-bold text-teal-700">
                  {total > 0 ? Math.round((approved / total) * 100) : 0}%
                </span>
              </div>
            </div>

            {/* Recent Inquiries Received */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Recent Client Inquiries</h3>
                    <p className="text-xs text-slate-400">Prospective buyers and viewing requests</p>
                  </div>
                  <Link
                    to="/agent/inquiries"
                    className="text-xs font-semibold text-[#0d9488] hover:underline flex items-center space-x-1"
                  >
                    <span>Manage all ({inquiries.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {inquiries.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-semibold">
                          <th className="pb-3">Client</th>
                          <th className="pb-3">Contact</th>
                          <th className="pb-3">Property</th>
                          <th className="pb-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {inquiries.slice(0, 5).map((inq) => (
                          <tr key={inq._id} className="hover:bg-slate-50">
                            <td className="py-3 font-bold text-slate-900">{inq.name}</td>
                            <td className="py-3 text-slate-500">
                              <div>{inq.phone}</div>
                              <div className="text-[10px] text-slate-400">{inq.email}</div>
                            </td>
                            <td className="py-3 font-medium text-slate-800 truncate max-w-[150px]">
                              {inq.property?.title || 'Listing'}
                            </td>
                            <td className="py-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  inq.status === 'responded'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : inq.status === 'read'
                                    ? 'bg-amber-50 text-amber-700'
                                    : 'bg-blue-50 text-blue-700'
                                }`}
                              >
                                {inq.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    No client inquiries received yet.
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Need to list a new unit?</span>
                <Link
                  to="/agent/properties/new"
                  className="font-bold text-[#0d9488] hover:underline"
                >
                  Create property listing &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AgentDashboard;
