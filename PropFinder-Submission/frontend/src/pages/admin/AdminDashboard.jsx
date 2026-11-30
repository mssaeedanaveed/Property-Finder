import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import {
  Users,
  Building2,
  Clock,
  CheckCircle,
  XCircle,
  MessageSquare,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [pendingProperties, setPendingProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminStats = async () => {
    setLoading(true);
    try {
      const [statsRes, propRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/properties?status=pending&limit=5'),
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }
      if (propRes.data.success) {
        setPendingProperties(propRes.data.properties || []);
      }
    } catch (err) {
      console.error('Failed to load admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const handleQuickApprove = async (id) => {
    try {
      await API.put(`/admin/properties/${id}/status`, { status: 'approved' });
      setPendingProperties((prev) => prev.filter((p) => p._id !== id));
      fetchAdminStats();
    } catch (err) {
      console.error('Approval failed:', err);
    }
  };

  const chartData = stats
    ? [
        { name: 'Approved', value: stats.properties.approved, color: '#0d9488' },
        { name: 'Pending Review', value: stats.properties.pending, color: '#f59e0b' },
        { name: 'Rejected', value: stats.properties.rejected, color: '#f43f5e' },
      ].filter((i) => i.value > 0)
    : [];

  return (
    <DashboardLayout
      title="Administrator Command Center"
      subtitle="Complete system oversight, property listing approval pipeline, and user management."
    >
      {loading ? (
        <LoadingSpinner text="Aggregating platform intelligence..." />
      ) : stats ? (
        <div className="space-y-8">
          {/* Key Metric Statistics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Total Users"
              value={stats.users.total}
              icon={Users}
              color="navy"
              subtitle={`${stats.users.agents} agents • ${stats.users.buyers} buyers`}
            />
            <StatsCard
              title="Total Listings"
              value={stats.properties.total}
              icon={Building2}
              color="teal"
              subtitle={`${stats.properties.approved} currently published`}
            />
            <StatsCard
              title="Pending Approval"
              value={stats.properties.pending}
              icon={Clock}
              color="amber"
              subtitle="Awaiting moderator action"
            />
            <StatsCard
              title="Total Inquiries"
              value={stats.inquiries.total}
              icon={MessageSquare}
              color="blue"
              subtitle="Generated client leads"
            />
          </div>

          {/* Listings Breakdown Chart & Pending Submissions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart */}
            <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">Listings Status</h3>
                <p className="text-xs text-slate-400">Moderation distribution</p>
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
                  <p className="text-xs text-slate-400">No properties in system</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Total Properties</span>
                <span className="font-bold text-slate-900">{stats.properties.total}</span>
              </div>
            </div>

            {/* Pending Approvals List */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Listings Requiring Approval</h3>
                    <p className="text-xs text-slate-400">Newly submitted agent properties awaiting verification</p>
                  </div>
                  <Link
                    to="/admin/properties?status=pending"
                    className="text-xs font-semibold text-[#0d9488] hover:underline flex items-center space-x-1"
                  >
                    <span>View all ({stats.properties.pending})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {pendingProperties.length > 0 ? (
                  <div className="space-y-3">
                    {pendingProperties.map((prop) => (
                      <div
                        key={prop._id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl gap-3"
                      >
                        <div>
                          <h4 className="font-bold text-xs text-slate-900 line-clamp-1">{prop.title}</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {prop.city} • PKR {prop.price?.toLocaleString()} • By{' '}
                            <strong>{prop.agent?.name || 'Agent'}</strong>
                          </p>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0">
                          <Link
                            to={`/properties/${prop._id}`}
                            className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Preview
                          </Link>
                          <button
                            onClick={() => handleQuickApprove(prop._id)}
                            className="px-2.5 py-1 bg-[#0d9488] hover:bg-[#0f766e] text-white rounded-lg text-xs font-semibold shadow-xs"
                          >
                            Approve
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    🎉 All submitted properties have been reviewed. No pending approvals!
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Review users and agents</span>
                <Link to="/admin/users" className="font-bold text-[#1e3a5f] hover:underline">
                  Manage registered users &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardLayout>
  );
};

export default AdminDashboard;
