import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import { Search, Trash2, ArrowUpRight, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

const SavedSearchesPage = () => {
  const [savedSearches, setSavedSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchSavedSearches = async () => {
    setLoading(true);
    try {
      const res = await API.get('/saved-searches');
      if (res.data.success) {
        setSavedSearches(res.data.savedSearches || []);
      }
    } catch (err) {
      console.error('Failed to load saved searches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedSearches();
  }, []);

  const handleDelete = async (id) => {
    try {
      await API.delete(`/saved-searches/${id}`);
      setSavedSearches((prev) => prev.filter((item) => item._id !== id));
      toast.success('Saved search removed');
    } catch (err) {
      toast.error('Failed to delete search');
    }
  };

  const handleRunSearch = (filters) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, val]) => {
        if (val) params.append(key, val);
      });
    }
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <DashboardLayout
      title="Saved Search Filters"
      subtitle="Re-run your custom filter criteria with a single click."
    >
      {loading ? (
        <LoadingSpinner text="Loading saved searches..." />
      ) : savedSearches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedSearches.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-teal-200 transition"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-sm text-slate-900">{item.name}</h3>
                  <span className="text-[10px] text-slate-400">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Filter tags summary */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {item.filters?.city && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      City: {item.filters.city}
                    </span>
                  )}
                  {item.filters?.propertyType && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold capitalize">
                      Type: {item.filters.propertyType}
                    </span>
                  )}
                  {item.filters?.listingType && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold uppercase">
                      For: {item.filters.listingType}
                    </span>
                  )}
                  {item.filters?.minPrice && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      Min: {Number(item.filters.minPrice).toLocaleString()}
                    </span>
                  )}
                  {item.filters?.maxPrice && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      Max: {Number(item.filters.maxPrice).toLocaleString()}
                    </span>
                  )}
                  {item.filters?.bedrooms && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      {item.filters.bedrooms} Beds
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  onClick={() => handleDelete(item._id)}
                  className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                  title="Delete saved search"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => handleRunSearch(item.filters)}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-lg shadow-xs transition"
                >
                  <span>Run Search</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto">
          <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No Saved Searches</h3>
          <p className="text-xs text-slate-500 mt-1">
            When browsing properties, apply any filter and click "Save This Search" to bookmark it.
          </p>
        </div>
      )}
    </DashboardLayout>
  );
};

export default SavedSearchesPage;
