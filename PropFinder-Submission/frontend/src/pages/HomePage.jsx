import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import PropertyCard from '../components/PropertyCard';
import API from '../services/api';
import {
  Search,
  Building2,
  ShieldCheck,
  MapPin,
  Sparkles,
  ArrowRight,
  Headphones,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const HomePage = () => {
  const navigate = useNavigate();

  // Hero Search State
  const [listingType, setListingType] = useState('sale');
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Data states
  const [featuredProperties, setFeaturedProperties] = useState([]);
  const [recentProperties, setRecentProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, recentRes] = await Promise.all([
          API.get('/properties/featured'),
          API.get('/properties/recent'),
        ]);

        if (featuredRes.data.success) {
          setFeaturedProperties(featuredRes.data.properties || []);
        }
        if (recentRes.data.success) {
          setRecentProperties(recentRes.data.properties || []);
        }
      } catch (err) {
        console.error('Error fetching home properties:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (listingType) params.append('listingType', listingType);
    if (city) params.append('city', city);
    if (propertyType) params.append('propertyType', propertyType);
    if (minPrice) params.append('minPrice', minPrice);
    if (maxPrice) params.append('maxPrice', maxPrice);

    navigate(`/properties?${params.toString()}`);
  };

  const popularCities = [
    {
      name: 'Islamabad',
      tag: 'Federal Capital',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80',
      description: 'Luxury apartments & Margalla view villas',
    },
    {
      name: 'Lahore',
      tag: 'Heart of Punjab',
      image: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=600&q=80',
      description: 'Modern DHA villas & Gulberg duplexes',
    },
    {
      name: 'Karachi',
      tag: 'Coastal Metropolis',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80',
      description: 'Seaview flats & prime Clifton plots',
    },
    {
      name: 'Rawalpindi',
      tag: 'Twin City',
      image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80',
      description: 'Bahria Town & residential communities',
    },
  ];

  return (
    <MainLayout>
      {/* 1. HERO SECTION */}
      <section className="relative bg-gradient-to-br from-[#12263f] via-[#1e3a5f] to-[#0f766e] text-white py-20 lg:py-28 px-4 overflow-hidden">
        {/* Subtle geometric pattern overlay */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-semibold text-teal-300 border border-white/10">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Discover Verified Commercial & Residential Real Estate</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Find Your Dream Property in <span className="text-[#14b8a6]">Pakistan</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Search thousands of verified houses, apartments, plots, and commercial listings.
            Explore on an interactive map and directly contact certified agents.
          </p>

          {/* Large Hero Search Box */}
          <div className="mt-8 bg-white rounded-3xl p-4 sm:p-6 shadow-2xl text-slate-800 max-w-4xl mx-auto border border-slate-100">
            {/* Buy / Rent Switch Pills */}
            <div className="flex space-x-2 mb-4 max-w-xs">
              <button
                type="button"
                onClick={() => setListingType('sale')}
                className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                  listingType === 'sale'
                    ? 'bg-[#1e3a5f] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Buy Property
              </button>
              <button
                type="button"
                onClick={() => setListingType('rent')}
                className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                  listingType === 'rent'
                    ? 'bg-[#0d9488] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Rent Property
              </button>
            </div>

            {/* Inputs Grid */}
            <form onSubmit={handleHeroSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* City Selection */}
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="City (e.g. Islamabad, Lahore)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488] focus:bg-white"
                />
              </div>

              {/* Property Type */}
              <div>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full py-3 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#0d9488] focus:bg-white text-slate-700"
                >
                  <option value="">All Property Types</option>
                  <option value="house">House / Villa</option>
                  <option value="apartment">Apartment</option>
                  <option value="commercial">Commercial</option>
                  <option value="plot">Plot</option>
                </select>
              </div>

              {/* Min - Max Price */}
              <div className="flex items-center space-x-1.5">
                <input
                  type="number"
                  placeholder="Min Price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full py-3 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
                />
                <span className="text-slate-400 text-xs">-</span>
                <input
                  type="number"
                  placeholder="Max Price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full py-3 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
                />
              </div>

              {/* Submit Search Button */}
              <div>
                <button
                  type="submit"
                  className="w-full h-full py-3 px-6 bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center space-x-2"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Properties</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PROPERTIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <div className="flex items-center space-x-2 text-[#0d9488] text-xs font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Handpicked Premium Selections</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Featured Properties
            </h2>
          </div>
          <Link
            to="/properties"
            className="mt-3 sm:mt-0 inline-flex items-center space-x-1 text-xs font-semibold text-[#0d9488] hover:text-[#0f766e]"
          >
            <span>View all listings</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Fetching featured properties..." />
        ) : featuredProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProperties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">No featured properties currently listed.</p>
          </div>
        )}
      </section>

      {/* 3. POPULAR CITIES */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Explore Popular Real Estate Hubs
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Browse residential and commercial investments across Pakistan’s fastest growing metropolitan areas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularCities.map((c) => (
              <Link
                key={c.name}
                to={`/properties?city=${c.name}`}
                className="group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 aspect-4/5 block"
              >
                <img
                  src={c.image}
                  alt={c.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent"></div>
                <div className="absolute bottom-0 p-5 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 bg-teal-950/60 px-2 py-0.5 rounded backdrop-blur">
                    {c.tag}
                  </span>
                  <h3 className="text-xl font-bold mt-1.5">{c.name}</h3>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-1">{c.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. RECENT PROPERTIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8">
          <div>
            <div className="flex items-center space-x-2 text-[#1e3a5f] text-xs font-bold uppercase tracking-wider mb-1">
              <Compass className="w-4 h-4" />
              <span>Fresh Market Additions</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Recently Added Properties
            </h2>
          </div>
          <Link
            to="/properties?sort=newest"
            className="mt-3 sm:mt-0 inline-flex items-center space-x-1 text-xs font-semibold text-[#1e3a5f] hover:text-[#0d9488]"
          >
            <span>See all newest</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Fetching recent properties..." />
        ) : recentProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentProperties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-600">No properties available yet.</p>
          </div>
        )}
      </section>

      {/* 5. WHY CHOOSE US */}
      <section className="bg-white py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0d9488]">
              The PropFinder Advantage
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Why Choose Our Real Estate Portal
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Designed to solve scattered listings, untrusted brokers, and outdated prices with verified records.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-200 transition">
              <div className="w-12 h-12 bg-teal-100 text-[#0d9488] rounded-xl flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1.5">Admin Verified Listings</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every listing is reviewed and approved by administrators to eliminate duplicate and counterfeit properties.
              </p>
            </div>

            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-200 transition">
              <div className="w-12 h-12 bg-blue-100 text-[#1e3a5f] rounded-xl flex items-center justify-center mb-4">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1.5">Interactive Map View</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Powered by Leaflet and OpenStreetMap. Explore exact street positions and neighborhood amenities with pin accuracy.
              </p>
            </div>

            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-200 transition">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mb-4">
                <Headphones className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1.5">Direct Agent Inquiries</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Connect directly with property agents without middlemen. Track responses and questions from your dashboard.
              </p>
            </div>

            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 hover:border-teal-200 transition">
              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1.5">Saved Searches & Alerts</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Bookmark properties to favorites and save complex filter criteria to review listings with a single click.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. AGENT CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-[#1e3a5f] to-[#0d9488] rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between shadow-xl">
          <div className="space-y-3 text-center md:text-left max-w-xl">
            <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
              Are You a Certified Real Estate Agent?
            </h3>
            <p className="text-xs sm:text-sm text-teal-100 leading-relaxed">
              Publish your residential and commercial properties, upload high-resolution images, manage inquiries, and reach verified buyers effortlessly.
            </p>
          </div>
          <div className="mt-6 md:mt-0 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <Link
              to="/register"
              className="px-6 py-3 bg-white text-[#1e3a5f] font-bold text-xs sm:text-sm rounded-xl shadow-md hover:bg-slate-100 transition text-center"
            >
              Register as Agent
            </Link>
            <Link
              to="/properties"
              className="px-6 py-3 bg-black/20 hover:bg-black/30 border border-white/20 text-white font-bold text-xs sm:text-sm rounded-xl transition text-center"
            >
              Explore Map
            </Link>
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default HomePage;
