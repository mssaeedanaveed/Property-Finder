import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import PropertyCard from '../components/PropertyCard';
import SearchFilters from '../components/SearchFilters';
import LoadingSpinner from '../components/LoadingSpinner';
import API from '../services/api';
import {
  MapPin,
  LayoutGrid,
  List,
  Building2,
  ChevronLeft,
  ChevronRight,
  Map,
} from 'lucide-react';

const PropertiesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Helper to extract initial filters from URL query
  const getInitialFilters = () => ({
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    propertyType: searchParams.get('propertyType') || '',
    listingType: searchParams.get('listingType') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    minArea: searchParams.get('minArea') || '',
    maxArea: searchParams.get('maxArea') || '',
    sort: searchParams.get('sort') || 'newest',
    page: parseInt(searchParams.get('page'), 10) || 1,
  });

  // Draft filters edited by user in UI inputs before applying
  const [draftFilters, setDraftFilters] = useState(getInitialFilters);

  // Applied parameters actively querying the backend
  const [appliedFilters, setAppliedFilters] = useState(getInitialFilters);

  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  // Single unified effect driven by appliedFilters
  useEffect(() => {
    let isCancelled = false;

    const executeFetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams();
        Object.entries(appliedFilters).forEach(([key, val]) => {
          if (val !== undefined && val !== null && val !== '') {
            query.append(key, String(val));
          }
        });

        // Mirror committed query in browser URL
        setSearchParams(query, { replace: true });

        const res = await API.get(`/properties?${query.toString()}`);
        if (!isCancelled && res.data.success) {
          setProperties(res.data.properties || []);
          setPagination(res.data.pagination || { total: 0, pages: 1, page: 1 });
        }
      } catch (err) {
        if (!isCancelled) {
          console.error('Failed to fetch properties:', err);
          setError(err.response?.data?.message || 'Failed to load properties matching your criteria.');
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    executeFetch();

    return () => {
      isCancelled = true;
    };
  }, [appliedFilters, setSearchParams]);

  const handleApplyFilters = () => {
    // Commit draft values and reset pagination to page 1
    setAppliedFilters({
      ...draftFilters,
      page: 1,
    });
  };

  const handleResetFilters = () => {
    const defaultState = {
      search: '',
      city: '',
      propertyType: '',
      listingType: '',
      minPrice: '',
      maxPrice: '',
      bedrooms: '',
      minArea: '',
      maxArea: '',
      sort: 'newest',
      page: 1,
    };
    setDraftFilters(defaultState);
    setAppliedFilters(defaultState);
  };

  const handleSortChange = (newSort) => {
    setDraftFilters((prev) => ({ ...prev, sort: newSort }));
    setAppliedFilters((prev) => ({ ...prev, sort: newSort, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setAppliedFilters((prev) => ({ ...prev, page: newPage }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs and Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Real Estate Properties
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Showing {pagination.total} approved listings across Pakistan
            </p>
          </div>

          <div className="mt-4 sm:mt-0 flex items-center space-x-2">
            <Link
              to="/map"
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-teal-50 text-[#0d9488] border border-teal-200 text-xs font-bold hover:bg-teal-100 transition"
            >
              <Map className="w-4 h-4" />
              <span>Interactive Map View</span>
            </Link>
          </div>
        </div>

        {/* Search Filters Component */}
        <SearchFilters
          filters={draftFilters}
          onChange={setDraftFilters}
          onReset={handleResetFilters}
          onApply={handleApplyFilters}
        />

        {/* Toolbar: Sort and View Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200 mb-6 gap-3">
          <div className="text-xs text-slate-500 font-medium">
            Found <span className="font-bold text-slate-900">{pagination.total}</span> properties matching criteria
          </div>

          <div className="flex items-center space-x-3">
            {/* Sort Selection */}
            <div className="flex items-center space-x-2">
              <label htmlFor="sort-select" className="text-xs font-semibold text-slate-600">
                Sort:
              </label>
              <select
                id="sort-select"
                value={appliedFilters.sort}
                onChange={(e) => handleSortChange(e.target.value)}
                className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0d9488]"
              >
                <option value="newest">Newest Listings</option>
                <option value="price_asc">Lowest Price</option>
                <option value="price_desc">Highest Price</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md text-xs transition ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md text-xs transition ${
                  viewMode === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Listings Display */}
        {loading ? (
          <LoadingSpinner text="Searching listings from MongoDB Atlas..." />
        ) : error ? (
          <div className="bg-red-50/80 rounded-2xl border border-red-200 p-8 text-center max-w-lg mx-auto">
            <h3 className="text-sm font-bold text-red-800">Unable to load properties</h3>
            <p className="text-xs text-red-600 mt-1 mb-4">{error}</p>
            <button
              onClick={handleApplyFilters}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl shadow-xs transition"
            >
              Try Again
            </button>
          </div>
        ) : properties.length > 0 ? (
          <>
            <div
              className={`grid gap-6 ${
                viewMode === 'grid'
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1'
              }`}
            >
              {properties.map((property) => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>

            {/* Pagination Controls */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center space-x-2 mt-12">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center space-x-1">
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p)}
                      className={`w-9 h-9 rounded-xl text-xs font-bold transition ${
                        pagination.page === p
                          ? 'bg-[#1e3a5f] text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                  className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-lg mx-auto">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No properties match your filters</h3>
            <p className="text-xs text-slate-500 mt-1 mb-6">
              Try adjusting your price range, searching for another city, or resetting the search filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-semibold rounded-xl shadow-xs transition"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default PropertiesPage;
