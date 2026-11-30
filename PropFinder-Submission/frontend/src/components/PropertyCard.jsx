import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bed, Bath, Maximize2, MapPin, Heart, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import toast from 'react-hot-toast';

const PropertyCard = ({ property, initialIsFavorite = false, onFavoriteToggle }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [favLoading, setFavLoading] = useState(false);

  // Format price nicely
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

    return `PKR ${formatted}${listingType === 'rent' ? '/mo' : ''}`;
  };

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please login to save properties to favorites');
      navigate('/login');
      return;
    }

    if (favLoading) return;
    setFavLoading(true);

    try {
      if (isFavorite) {
        await API.delete(`/favorites/${property._id}`);
        setIsFavorite(false);
        toast.success('Removed from favorites');
        if (onFavoriteToggle) onFavoriteToggle(property._id, false);
      } else {
        await API.post('/favorites', { propertyId: property._id });
        setIsFavorite(true);
        toast.success('Saved to favorites!');
        if (onFavoriteToggle) onFavoriteToggle(property._id, true);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update favorite');
    } finally {
      setFavLoading(false);
    }
  };

  const mainImage =
    property.images && property.images.length > 0
      ? property.images[0].url
      : 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80';

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* Image Thumbnail Container */}
      <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
        <img
          src={mainImage}
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80';
          }}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Status badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider shadow-sm text-white ${
              property.listingType === 'rent' ? 'bg-[#0d9488]' : 'bg-[#1e3a5f]'
            }`}
          >
            For {property.listingType}
          </span>
          {property.featured && (
            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider shadow-sm text-white bg-amber-500">
              Featured
            </span>
          )}
        </div>

        {/* Favorite Button */}
        <button
          onClick={handleFavoriteClick}
          disabled={favLoading}
          aria-label="Save to favorites"
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-red-500 shadow-md backdrop-blur transition-colors z-10"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isFavorite ? 'fill-red-500 text-red-500' : 'text-slate-600'
            }`}
          />
        </button>

        {/* Price tag on image bottom */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent p-3 pt-6 flex items-baseline justify-between text-white">
          <span className="text-lg font-bold tracking-tight">
            {formatPrice(property.price, property.listingType)}
          </span>
          <span className="text-xs bg-white/20 backdrop-blur px-2 py-0.5 rounded text-white capitalize font-medium">
            {property.propertyType}
          </span>
        </div>
      </div>

      {/* Property Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <Link to={`/properties/${property._id}`}>
            <h3 className="font-semibold text-slate-800 text-base line-clamp-1 hover:text-[#0d9488] transition-colors">
              {property.title}
            </h3>
          </Link>
          <div className="flex items-center text-slate-500 text-xs mt-1.5 mb-3">
            <MapPin className="w-3.5 h-3.5 mr-1 text-[#0d9488] shrink-0" />
            <span className="line-clamp-1">{property.address || property.city}</span>
          </div>
        </div>

        {/* Specification Icons */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-slate-600 text-xs">
          {property.propertyType !== 'plot' && property.propertyType !== 'commercial' ? (
            <>
              <div className="flex items-center space-x-1" title="Bedrooms">
                <Bed className="w-4 h-4 text-slate-400" />
                <span className="font-semibold text-slate-700">{property.bedrooms || 0}</span>
                <span className="text-slate-400">Beds</span>
              </div>
              <div className="flex items-center space-x-1" title="Bathrooms">
                <Bath className="w-4 h-4 text-slate-400" />
                <span className="font-semibold text-slate-700">{property.bathrooms || 0}</span>
                <span className="text-slate-400">Baths</span>
              </div>
            </>
          ) : (
            <div className="flex items-center space-x-1 text-teal-700 font-medium">
              <Tag className="w-3.5 h-3.5" />
              <span className="capitalize">{property.propertyType}</span>
            </div>
          )}
          <div className="flex items-center space-x-1" title="Area">
            <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-700">{property.area?.toLocaleString()}</span>
            <span className="text-slate-400">{property.areaUnit || 'sqft'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
