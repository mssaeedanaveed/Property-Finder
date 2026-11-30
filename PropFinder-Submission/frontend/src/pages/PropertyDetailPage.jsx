import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import PropertyGallery from '../components/PropertyGallery';
import MapComponent from '../components/MapComponent';
import InquiryForm from '../components/InquiryForm';
import PropertyCard from '../components/PropertyCard';
import LoadingSpinner from '../components/LoadingSpinner';
import API from '../services/api';
import {
  Bed,
  Bath,
  Maximize2,
  MapPin,
  Calendar,
  Share2,
  Heart,
  ShieldCheck,
  Check,
  Building,
  User,
  Phone,
  Mail,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const PropertyDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [property, setProperty] = useState(null);
  const [similarProperties, setSimilarProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/properties/${id}`);
        if (res.data.success) {
          setProperty(res.data.property);
          setSimilarProperties(res.data.similarProperties || []);
        }

        // If authenticated, check favorite status
        if (isAuthenticated) {
          try {
            const favRes = await API.get(`/favorites/check/${id}`);
            if (favRes.data.success) {
              setIsFavorite(favRes.data.isFavorite);
            }
          } catch (e) {
            // Ignore favorite check error for guests
          }
        }
      } catch (err) {
        console.error('Failed to load property details:', err);
        toast.error('Property not found or unavailable');
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyDetails();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id, isAuthenticated]);

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to save this property');
      return;
    }
    try {
      if (isFavorite) {
        await API.delete(`/favorites/${id}`);
        setIsFavorite(false);
        toast.success('Removed from favorites');
      } else {
        await API.post('/favorites', { propertyId: id });
        setIsFavorite(true);
        toast.success('Saved to favorites!');
      }
    } catch (err) {
      toast.error('Failed to update favorite');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: property?.title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  const formatPrice = (price, listingType) => {
    if (!price && price !== 0) return 'Price on Request';
    let formatted = '';
    if (price >= 10000000) {
      formatted = `${(price / 10000000).toFixed(2)} Crore`;
    } else if (price >= 100000) {
      formatted = `${(price / 100000).toFixed(2)} Lac`;
    } else {
      formatted = price.toLocaleString();
    }
    return `PKR ${formatted}${listingType === 'rent' ? ' / month' : ''}`;
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="py-20">
          <LoadingSpinner text="Loading property details..." />
        </div>
      </MainLayout>
    );
  }

  if (!property) {
    return (
      <MainLayout>
        <div className="max-w-md mx-auto py-24 text-center">
          <Building className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-800">Property Not Found</h2>
          <p className="text-xs text-slate-500 mt-2 mb-6">
            The property you are looking for may have been removed or is pending approval.
          </p>
          <Link
            to="/properties"
            className="px-4 py-2 bg-[#0d9488] text-white text-xs font-semibold rounded-xl"
          >
            Back to Properties
          </Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header: Title, Price, Share & Favorite Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between pb-6 border-b border-slate-200 mb-6 gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider text-white shadow-xs ${
                  property.listingType === 'rent' ? 'bg-[#0d9488]' : 'bg-[#1e3a5f]'
                }`}
              >
                For {property.listingType}
              </span>
              <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700 capitalize">
                {property.propertyType}
              </span>
              {property.featured && (
                <span className="px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-amber-500 text-white">
                  Featured
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {property.title}
            </h1>

            <div className="flex items-center text-slate-600 text-sm">
              <MapPin className="w-4 h-4 text-[#0d9488] mr-1.5 shrink-0" />
              <span>{property.address}, {property.city}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-end justify-between gap-3">
            <div className="text-2xl sm:text-3xl font-black text-[#1e3a5f]">
              {formatPrice(property.price, property.listingType)}
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleShare}
                className="flex items-center space-x-1.5 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 transition"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>

              <button
                onClick={handleToggleFavorite}
                className={`flex items-center space-x-1.5 px-3.5 py-2 border rounded-xl text-xs font-semibold transition ${
                  isFavorite
                    ? 'border-red-200 bg-red-50 text-red-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-red-600' : ''}`} />
                <span>{isFavorite ? 'Favorited' : 'Save'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Gallery Section */}
        <div className="mb-10">
          <PropertyGallery images={property.images} />
        </div>

        {/* Main Content: Left Details, Right Sidebar Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          {/* Left Column (8 cols): Specifications, Description, Amenities, Map */}
          <div className="lg:col-span-8 space-y-8">
            {/* Key Specifications Grid */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h2 className="text-base font-bold text-slate-900 mb-4">Key Specifications</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center space-x-3">
                  <Bed className="w-6 h-6 text-[#1e3a5f]" />
                  <div>
                    <p className="text-xs text-slate-400">Bedrooms</p>
                    <p className="text-sm font-bold text-slate-900">{property.bedrooms || 0}</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center space-x-3">
                  <Bath className="w-6 h-6 text-[#1e3a5f]" />
                  <div>
                    <p className="text-xs text-slate-400">Bathrooms</p>
                    <p className="text-sm font-bold text-slate-900">{property.bathrooms || 0}</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center space-x-3">
                  <Maximize2 className="w-6 h-6 text-[#0d9488]" />
                  <div>
                    <p className="text-xs text-slate-400">Property Area</p>
                    <p className="text-sm font-bold text-slate-900">
                      {property.area} {property.areaUnit || 'sqft'}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center space-x-3">
                  <Building className="w-6 h-6 text-[#0d9488]" />
                  <div>
                    <p className="text-xs text-slate-400">Property Type</p>
                    <p className="text-sm font-bold text-slate-900 capitalize">{property.propertyType}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
              <h2 className="text-base font-bold text-slate-900">Property Description</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Amenities & Features */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <h2 className="text-base font-bold text-slate-900 mb-4">Amenities & Features</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.amenities.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center space-x-2 text-xs font-medium text-slate-700 bg-slate-50 py-2.5 px-3 rounded-xl border border-slate-100"
                    >
                      <Check className="w-4 h-4 text-[#0d9488] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Interactive Location Map */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">Property Location</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{property.address}, {property.city}</p>
                </div>
                <span className="text-[11px] font-semibold text-[#0d9488] bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
                  OpenStreetMap
                </span>
              </div>
              <div className="h-80 w-full rounded-xl overflow-hidden">
                <MapComponent singleProperty={property} />
              </div>
            </div>
          </div>

          {/* Right Column (4 cols): Agent Contact Card & Inquiry Form */}
          <div className="lg:col-span-4 space-y-6">
            {/* Agent Contact Card */}
            {property.agent && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs text-center">
                <div className="w-20 h-20 rounded-full bg-[#1e3a5f] text-white flex items-center justify-center font-bold text-2xl mx-auto mb-3 shadow-sm">
                  {property.agent.avatar ? (
                    <img
                      src={property.agent.avatar}
                      alt={property.agent.name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    property.agent.name?.charAt(0).toUpperCase() || 'A'
                  )}
                </div>
                <h3 className="font-bold text-base text-slate-900">{property.agent.name}</h3>
                <p className="text-xs text-teal-600 font-semibold mb-4">Official Property Agent</p>

                <div className="space-y-2 text-xs text-slate-600 text-left bg-slate-50 p-4 rounded-xl border border-slate-100">
                  {property.agent.phone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4 text-[#0d9488] shrink-0" />
                      <a href={`tel:${property.agent.phone}`} className="hover:underline font-medium">
                        {property.agent.phone}
                      </a>
                    </div>
                  )}
                  {property.agent.email && (
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4 text-[#0d9488] shrink-0" />
                      <a href={`mailto:${property.agent.email}`} className="hover:underline font-medium">
                        {property.agent.email}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Direct Inquiry Form */}
            <InquiryForm propertyId={property._id} agent={property.agent} />
          </div>
        </div>

        {/* Similar Properties Section */}
        {similarProperties.length > 0 && (
          <section className="pt-8 border-t border-slate-200">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-6">
              Similar Properties You May Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProperties.map((simProp) => (
                <PropertyCard key={simProp._id} property={simProp} />
              ))}
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  );
};

export default PropertyDetailPage;
