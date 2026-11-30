import React, { useState } from 'react';
import { Search, RotateCcw, SlidersHorizontal, ChevronDown, BookmarkPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import toast from 'react-hot-toast';

const SearchFilters = ({ filters, onChange, onReset, onApply }) => {
  const { isAuthenticated } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleInputChange = (field, value) => {
    onChange({ ...filters, [field]: value });
  };

  const handleSaveSearch = async (e) => {
    e.preventDefault();
    if (!searchName.trim()) {
      toast.error('Please enter a name for this search');
      return;
    }
    setSaving(true);
    try {
      await API.post('/saved-searches', {
        name: searchName.trim(),
        filters,
      });
      toast.success('Search filters saved to your dashboard!');
      setSaveModalOpen(false);
      setSearchName('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save search');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 mb-6">
      {/* Top Search Bar Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* City / Keyword Input */}
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search city, sector, or keyword (e.g. Islamabad, DHA)..."
            value={filters.search || ''}
            onChange={(e) => handleInputChange('search', e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488] focus:bg-white transition"
          />
        </div>

        {/* Buy / Rent Switch */}
        <div className="md:col-span-3 flex bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => handleInputChange('listingType', '')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
              !filters.listingType ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => handleInputChange('listingType', 'sale')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
              filters.listingType === 'sale' ? 'bg-[#1e3a5f] text-white shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Buy
          </button>
          <button
            type="button"
            onClick={() => handleInputChange('listingType', 'rent')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
              filters.listingType === 'rent' ? 'bg-[#0d9488] text-white shadow-xs' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Rent
          </button>
        </div>

        {/* Property Type Dropdown */}
        <div className="md:col-span-2">
          <select
            value={filters.propertyType || ''}
            onChange={(e) => handleInputChange('propertyType', e.target.value)}
            className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488] focus:bg-white transition text-slate-700"
          >
            <option value="">All Types</option>
            <option value="house">House / Villa</option>
            <option value="apartment">Apartment / Flat</option>
            <option value="commercial">Commercial</option>
            <option value="plot">Plot</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="md:col-span-2 flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className={`flex-1 flex items-center justify-center space-x-1 py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
              isExpanded
                ? 'border-teal-500 bg-teal-50 text-teal-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>More</span>
            <ChevronDown className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>

          {onApply && (
            <button
              type="button"
              onClick={onApply}
              className="py-2.5 px-4 bg-[#0d9488] hover:bg-[#0f766e] text-white font-semibold text-xs rounded-xl shadow-xs transition"
            >
              Apply
            </button>
          )}
        </div>
      </div>

      {/* Expanded Filters Drawer */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeIn">
          {/* Price Range */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Price Range (PKR)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                placeholder="Min Price"
                value={filters.minPrice || ''}
                onChange={(e) => handleInputChange('minPrice', e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#0d9488] focus:outline-none"
              />
              <span className="text-slate-400 text-xs">-</span>
              <input
                type="number"
                placeholder="Max Price"
                value={filters.maxPrice || ''}
                onChange={(e) => handleInputChange('maxPrice', e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#0d9488] focus:outline-none"
              />
            </div>
          </div>

          {/* Bedrooms */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Bedrooms
            </label>
            <select
              value={filters.bedrooms || ''}
              onChange={(e) => handleInputChange('bedrooms', e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#0d9488] focus:outline-none text-slate-700"
            >
              <option value="">Any Bedrooms</option>
              <option value="1">1 Bedroom</option>
              <option value="2">2 Bedrooms</option>
              <option value="3">3 Bedrooms</option>
              <option value="4">4 Bedrooms</option>
              <option value="5">5+ Bedrooms</option>
            </select>
          </div>

          {/* Area Range (sqft) */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Area Range (sqft)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                placeholder="Min Sqft"
                value={filters.minArea || ''}
                onChange={(e) => handleInputChange('minArea', e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#0d9488] focus:outline-none"
              />
              <span className="text-slate-400 text-xs">-</span>
              <input
                type="number"
                placeholder="Max Sqft"
                value={filters.maxArea || ''}
                onChange={(e) => handleInputChange('maxArea', e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#0d9488] focus:outline-none"
              />
            </div>
          </div>

          {/* City Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Popular City
            </label>
            <select
              value={filters.city || ''}
              onChange={(e) => handleInputChange('city', e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-1 focus:ring-[#0d9488] focus:outline-none text-slate-700"
            >
              <option value="">All Cities</option>
              <option value="Islamabad">Islamabad</option>
              <option value="Lahore">Lahore</option>
              <option value="Karachi">Karachi</option>
              <option value="Rawalpindi">Rawalpindi</option>
              <option value="Faisalabad">Faisalabad</option>
            </select>
          </div>

          {/* Reset & Save Search Buttons */}
          <div className="sm:col-span-2 lg:col-span-4 flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onReset}
              className="flex items-center space-x-1.5 text-xs text-slate-500 hover:text-slate-800 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset all filters</span>
            </button>

            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setSaveModalOpen(true)}
                className="flex items-center space-x-1 text-xs font-semibold text-[#0d9488] hover:text-[#0f766e] bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-200 transition"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Save This Search</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Save Search Modal */}
      {saveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-100">
            <h3 className="text-base font-bold text-slate-900 mb-2">Save Search Preferences</h3>
            <p className="text-xs text-slate-500 mb-4">
              Give this search a name to quickly re-run it anytime from your user dashboard.
            </p>
            <form onSubmit={handleSaveSearch}>
              <input
                type="text"
                placeholder="e.g. Islamabad 3-Bed Luxury Apartments"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488] mb-4"
                autoFocus
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSaveModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0d9488] hover:bg-[#0f766e] rounded-lg shadow-xs"
                >
                  {saving ? 'Saving...' : 'Save Search'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchFilters;
