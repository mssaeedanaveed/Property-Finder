import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import MapComponent from '../components/MapComponent';
import PropertyCard from '../components/PropertyCard';
import API from '../services/api';
import {
  Search,
  Filter,
  Layers,
  ChevronRight,
  ChevronLeft,
  X,
  Building2,
  MapPin,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const MapPage = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Filters
  const [filters, setFilters] = useState({
    city: '',
    propertyType: '',
    listingType: '',
    search: '',
  });

  const fetchMapProperties = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (filters.city) query.append('city', filters.city);
      if (filters.propertyType) query.append('propertyType', filters.propertyType);
      if (filters.listingType) query.append('listingType', filters.listingType);
      if (filters.search) query.append('search', filters.search);
      query.append('limit', '50'); // Map loads up to 50 locations

      const res = await API.get(`/properties?${query.toString()}`);
      if (res.data.success) {
        setProperties(res.data.properties || []);
      }
    } catch (err) {
      console.error('Failed to load map listings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMapProperties();
  }, [filters.city, filters.propertyType, filters.listingType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMapProperties();
  };

  return (
    <MainLayout>
      <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden flex flex-col">
        {/* Top Floating Filter Bar */}
        <div className="bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3 z-20 shadow-xs">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-7xl mx-auto flex flex-wrap items-center gap-2 sm:gap-4"
          >
            {/* Search Input */}
            <div className="flex-1 min-w-[200px] relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search city, neighborhood, or keywords..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0d9488]"
              />
            </div>

            {/* City Selection */}
            <select
              value={filters.city}
              onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
            >
              <option value="">All Cities</option>
              <option value="Islamabad">Islamabad</option>
              <option value="Lahore">Lahore</option>
              <option value="Karachi">Karachi</option>
              <option value="Rawalpindi">Rawalpindi</option>
              <option value="Faisalabad">Faisalabad</option>
            </select>

            {/* Listing Type */}
            <select
              value={filters.listingType}
              onChange={(e) => setFilters({ ...filters, listingType: e.target.value })}
              className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
            >
              <option value="">Buy & Rent</option>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>

            {/* Property Type */}
            <select
              value={filters.propertyType}
              onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
              className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
            >
              <option value="">All Types</option>
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="commercial">Commercial</option>
              <option value="plot">Plot</option>
            </select>

            <button
              type="submit"
              className="px-3.5 py-1.5 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-lg shadow-xs transition"
            >
              Filter
            </button>

            {/* Sidebar Toggle Button */}
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="ml-auto flex items-center space-x-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{sidebarOpen ? 'Hide Cards' : 'Show Cards'}</span>
            </button>
          </form>
        </div>

        {/* Map & Side Drawer Area */}
        <div className="relative flex-1 w-full h-full">
          {/* Main Map */}
          <div className="absolute inset-0 z-0">
            {loading ? (
              <div className="h-full flex items-center justify-center bg-slate-100">
                <LoadingSpinner text="Rendering map coordinates..." />
              </div>
            ) : (
              <MapComponent properties={properties} height="100%" />
            )}
          </div>

          {/* Collapsible Floating Properties Panel */}
          {sidebarOpen && (
            <div className="absolute top-4 left-4 bottom-4 w-80 sm:w-96 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/90 z-10 flex flex-col overflow-hidden animate-fadeIn">
              <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Map Results</h3>
                  <p className="text-[11px] text-slate-500">{properties.length} properties marked</p>
                </div>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {properties.length > 0 ? (
                  properties.map((property) => (
                    <div key={property._id} className="scale-95 origin-top">
                      <PropertyCard property={property} />
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 px-4">
                    <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-600 font-medium">No properties match your map filters.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default MapPage;
