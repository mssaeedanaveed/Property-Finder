import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatsCard from '../../components/StatsCard';
import PropertyCard from '../../components/PropertyCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import {
  Heart,
  Search,
  MessageSquare,
  Building2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const BuyerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    favoritesCount: 0,
    savedSearchesCount: 0,
    inquiriesCount: 0,
  });
  const [favorites, setFavorites] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [favRes, searchRes, inqRes] = await Promise.all([
          API.get('/favorites'),
          API.get('/saved-searches'),
          API.get('/inquiries/user'),
        ]);

        const favs = favRes.data.favorites || [];
        const inqs = inqRes.data.inquiries || [];
        const searches = searchRes.data.savedSearches || [];

        setFavorites(favs.slice(0, 3));
        setInquiries(inqs.slice(0, 5));
        setStats({
          favoritesCount: favs.length,
          savedSearchesCount: searches.length,
          inquiriesCount: inqs.length,
        });
      } catch (err) {
        console.error('Failed to load buyer dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name}`}
      subtitle="Manage your saved properties, active searches, and agent inquiries."
    >
      {loading ? (
        <LoadingSpinner text="Loading your dashboard..." />
      ) : (
        <div className="space-y-8">
          {/* Key Metric Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <StatsCard
              title="Saved Properties"
              value={stats.favoritesCount}
              icon={Heart}
              color="red"
              subtitle="Favorited real estate listings"
            />
            <StatsCard
              title="Saved Searches"
              value={stats.savedSearchesCount}
              icon={Search}
              color="teal"
              subtitle="Custom filter presets"
            />
            <StatsCard
              title="Agent Inquiries"
              value={stats.inquiriesCount}
              icon={MessageSquare}
              color="blue"
              subtitle="Submitted requests"
            />
          </div>

          {/* Quick Action Navigation Bar */}
          <div className="bg-gradient-to-r from-[#1e3a5f] to-[#0d9488] p-6 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between shadow-sm">
            <div>
              <h3 className="text-base font-bold">Looking to explore new properties?</h3>
              <p className="text-xs text-teal-100 mt-1">
                Browse through recently verified listings across Islamabad, Lahore, Karachi, and more.
              </p>
            </div>
            <Link
              to="/properties"
              className="mt-4 sm:mt-0 px-4 py-2 bg-white text-[#1e3a5f] font-bold text-xs rounded-xl shadow-xs hover:bg-slate-100 transition whitespace-nowrap"
            >
              Explore Listings
            </Link>
          </div>

          {/* Recent Favorites Preview */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Your Saved Properties</h3>
              <Link
                to="/dashboard/favorites"
                className="text-xs font-semibold text-[#0d9488] hover:underline flex items-center space-x-1"
              >
                <span>View All ({stats.favoritesCount})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {favorites.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {favorites.map((fav) => (
                  <PropertyCard key={fav._id} property={fav.property} initialIsFavorite={true} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 text-xs">
                You haven't saved any properties yet. Browse listings and click the heart icon to save!
              </div>
            )}
          </div>

          {/* Recent Inquiries List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Recent Inquiries</h3>
              <Link
                to="/dashboard/inquiries"
                className="text-xs font-semibold text-[#0d9488] hover:underline flex items-center space-x-1"
              >
                <span>View All ({stats.inquiriesCount})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {inquiries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-semibold">
                      <th className="pb-3">Property</th>
                      <th className="pb-3">Inquiry Date</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {inquiries.map((inq) => (
                      <tr key={inq._id} className="hover:bg-slate-50">
                        <td className="py-3 font-semibold text-slate-900">
                          {inq.property?.title || 'Property listing'}
                        </td>
                        <td className="py-3 text-slate-500">
                          {new Date(inq.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              inq.status === 'responded'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : inq.status === 'read'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {inq.status}
                          </span>
                        </td>
                        <td className="py-3 text-slate-500 truncate max-w-xs">{inq.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 text-xs">
                No inquiries submitted yet. Inquire directly from any property detail page.
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default BuyerDashboard;
