import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import PropertyCard from '../../components/PropertyCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import { Heart, Building2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const res = await API.get('/favorites');
      if (res.data.success) {
        setFavorites(res.data.favorites || []);
      }
    } catch (err) {
      console.error('Failed to load favorites:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleFavoriteToggle = (propertyId, isFav) => {
    if (!isFav) {
      setFavorites((prev) => prev.filter((item) => item.property?._id !== propertyId));
    }
  };

  return (
    <DashboardLayout
      title="Saved Properties"
      subtitle="All your bookmarked houses, apartments, plots, and commercial listings."
    >
      {loading ? (
        <LoadingSpinner text="Fetching your saved favorites..." />
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((fav) => {
            if (!fav.property) return null;
            return (
              <PropertyCard
                key={fav._id}
                property={fav.property}
                initialIsFavorite={true}
                onFavoriteToggle={handleFavoriteToggle}
              />
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Saved Properties Yet</h3>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            When you find a property you like, click the heart icon on any listing card to save it here.
          </p>
          <Link
            to="/properties"
            className="px-4 py-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-xl shadow-xs transition"
          >
            Explore Properties
          </Link>
        </div>
      )}
    </DashboardLayout>
  );
};

export default FavoritesPage;
