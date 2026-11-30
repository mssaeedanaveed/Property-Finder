import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import MapComponent from '../../components/MapComponent';
import API from '../../services/api';
import {
  Upload,
  X,
  Plus,
  MapPin,
  Building2,
  DollarSign,
  Maximize2,
  Bed,
  Bath,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';

const COMMON_AMENITIES = [
  'Parking',
  'Garden',
  'Swimming Pool',
  'Gym',
  'Security',
  'Elevator',
  'Balcony',
  'Furnished',
  'Air Conditioning',
  'Heating',
  'Servant Quarter',
  'Park View',
];

const AddProperty = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    propertyType: 'house',
    listingType: 'sale',
    city: 'Islamabad',
    address: '',
    bedrooms: '3',
    bathrooms: '3',
    area: '',
    areaUnit: 'sqft',
  });

  const [amenities, setAmenities] = useState(['Parking', 'Security']);
  const [customAmenity, setCustomAmenity] = useState('');
  const [images, setImages] = useState([]); // [{ url, publicId }]
  const [location, setLocation] = useState({
    lat: 33.6844,
    lng: 72.9868, // Default to Islamabad
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleAmenity = (item) => {
    if (amenities.includes(item)) {
      setAmenities(amenities.filter((a) => a !== item));
    } else {
      setAmenities([...amenities, item]);
    }
  };

  const handleAddCustomAmenity = (e) => {
    e.preventDefault();
    if (customAmenity.trim() && !amenities.includes(customAmenity.trim())) {
      setAmenities([...amenities, customAmenity.trim()]);
      setCustomAmenity('');
    }
  };

  // Image upload handler
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    if (images.length + files.length > 10) {
      toast.error('You can upload a maximum of 10 photos');
      e.target.value = '';
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxSizeBytes = 5 * 1024 * 1024; // 5MB

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        toast.error(`"${file.name}" has an unsupported format. Allowed: JPG, PNG, WEBP`);
        e.target.value = '';
        return;
      }
      if (file.size > maxSizeBytes) {
        toast.error(`"${file.name}" exceeds the 5MB size limit`);
        e.target.value = '';
        return;
      }
    }

    setUploadingImages(true);
    const uploadData = new FormData();
    files.forEach((file) => {
      uploadData.append('images', file);
    });

    try {
      const res = await API.post('/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data && res.data.success && Array.isArray(res.data.images)) {
        const validPhotos = res.data.images.filter(
          (img) => img && typeof img.url === 'string' && img.url.trim() !== ''
        );
        if (validPhotos.length > 0) {
          setImages((prev) => [...prev, ...validPhotos]);
          toast.success(`${validPhotos.length} photo(s) uploaded successfully!`);
        } else {
          toast.error('Upload succeeded but no valid image URLs were returned.');
        }
      } else {
        const errMsg = res.data?.message || 'Server rejected the image upload.';
        toast.error(`Upload failed: ${errMsg}`);
      }
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      const errMsg = err.response?.data?.message || err.message || 'Image upload failed. Please try again.';
      toast.error(`Upload error: ${errMsg}`);
    } finally {
      setUploadingImages(false);
      e.target.value = ''; // Reset file input to allow retry of the same file
    }
  };

  const handleRemoveImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleMapLocationSelect = (lat, lng) => {
    setLocation({ lat, lng });
    toast.success(`Location set: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (uploadingImages) {
      toast.error('Please wait until all photos finish uploading.');
      return;
    }

    if (!formData.title || !formData.description || !formData.price || !formData.area || !formData.address) {
      toast.error('Please complete all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        bedrooms: Number(formData.bedrooms || 0),
        bathrooms: Number(formData.bathrooms || 0),
        area: Number(formData.area),
        amenities,
        images,
        location: {
          type: 'Point',
          coordinates: [location.lng, location.lat], // [lng, lat] GeoJSON format
        },
      };

      const res = await API.post('/properties', payload);
      if (res.data.success) {
        toast.success('Property submitted! Listing is pending administrator review.');
        navigate('/agent/properties');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit property');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Publish New Listing"
      subtitle="Fill in property specifications, upload photos to Cloudinary, and select map coordinates."
    >
      <form onSubmit={handleSubmit} className="max-w-4xl space-y-8 pb-12">
        {/* 1. Basic Details */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            1. Basic Property Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 1 Kanal Modern Spanish Villa in DHA Phase 6"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property Category *
              </label>
              <select
                value={formData.propertyType}
                onChange={(e) => handleInputChange('propertyType', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white text-slate-700"
              >
                <option value="house">House / Villa</option>
                <option value="apartment">Apartment / Flat</option>
                <option value="commercial">Commercial Space</option>
                <option value="plot">Plot / Land</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Listing Purpose *
              </label>
              <select
                value={formData.listingType}
                onChange={(e) => handleInputChange('listingType', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white text-slate-700"
              >
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Detailed Description *
              </label>
              <textarea
                rows={4}
                required
                placeholder="Highlight luxury features, room layout, flooring, neighborhood amenities..."
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white"
              ></textarea>
            </div>
          </div>
        </div>

        {/* 2. Pricing & Dimensions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            2. Price & Dimension Specifications
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Price (PKR) *
              </label>
              <input
                type="number"
                required
                placeholder="e.g. 45000000"
                value={formData.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property Area *
              </label>
              <div className="flex">
                <input
                  type="number"
                  required
                  placeholder="e.g. 2250"
                  value={formData.area}
                  onChange={(e) => handleInputChange('area', e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-l-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white"
                />
                <select
                  value={formData.areaUnit}
                  onChange={(e) => handleInputChange('areaUnit', e.target.value)}
                  className="px-2 py-2.5 bg-slate-100 border border-l-0 border-slate-200 rounded-r-xl text-xs text-slate-600"
                >
                  <option value="sqft">Sqft</option>
                  <option value="sqyd">Sqyd</option>
                  <option value="marla">Marla</option>
                  <option value="kanal">Kanal</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bedrooms</label>
              <input
                type="number"
                min="0"
                value={formData.bedrooms}
                onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bathrooms</label>
              <input
                type="number"
                min="0"
                value={formData.bathrooms}
                onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* 3. Location */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              3. Location
            </h2>
            <span className="text-[11px] text-teal-600 font-semibold bg-teal-50 px-2 py-0.5 rounded">
              Click on Map to Drop Pin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
              <input
                type="text"
                required
                placeholder="e.g. Islamabad"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Street Address *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. House 42, Street 18, Sector F-8/2"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488] focus:bg-white"
              />
            </div>
          </div>

          {/* Leaflet Picker Map */}
          <div className="space-y-2">
            <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-200">
              <MapComponent
                isPicker={true}
                pickerCoords={location}
                onLocationSelect={handleMapLocationSelect}
                height="100%"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span>Latitude: <strong className="text-slate-800">{location.lat.toFixed(5)}</strong></span>
              <span>Longitude: <strong className="text-slate-800">{location.lng.toFixed(5)}</strong></span>
            </div>
          </div>
        </div>

        {/* 4. Amenities Checklist */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            4. Features & Amenities
          </h2>

          <div className="flex flex-wrap gap-2">
            {COMMON_AMENITIES.map((item) => {
              const isSelected = amenities.includes(item);
              return (
                <button
                  type="button"
                  key={item}
                  onClick={() => toggleAmenity(item)}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-[#0d9488] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                  <span>{item}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <input
              type="text"
              placeholder="Add custom amenity (e.g. Solar Panels)..."
              value={customAmenity}
              onChange={(e) => setCustomAmenity(e.target.value)}
              className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-1 focus:ring-[#0d9488] w-64"
            />
            <button
              type="button"
              onClick={handleAddCustomAmenity}
              className="px-3 py-1.5 bg-[#1e3a5f] hover:bg-[#12263f] text-white text-xs font-semibold rounded-xl"
            >
              Add Feature
            </button>
          </div>
        </div>

        {/* 5. Property Photos */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">5. Property Photos</h2>
              <p className="text-xs text-slate-400">Upload up to 10 high-resolution images</p>
            </div>
            <span className="text-xs font-bold text-slate-500">{images.length}/10 uploaded</span>
          </div>

          {/* Upload Area */}
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-teal-400 transition cursor-pointer relative bg-slate-50/50">
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              disabled={uploadingImages}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <Upload className="w-8 h-8 text-[#0d9488] mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">
              {uploadingImages ? 'Uploading photos to Cloudinary...' : 'Click to select or drop images here'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Supports JPG, PNG, WEBP (Max 5MB each)</p>
          </div>

          {/* Uploaded Thumbnails */}
          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-2">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="relative group rounded-xl overflow-hidden aspect-4/3 bg-slate-100 border border-slate-200"
                >
                  <img src={img.url} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-90 hover:opacity-100 transition shadow-sm"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  {idx === 0 && (
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 bg-slate-900/80 text-white text-[9px] font-bold rounded">
                      Cover
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/agent/properties')}
            className="px-6 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || uploadingImages}
            className="px-8 py-3 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50"
          >
            {submitting ? 'Submitting for Approval...' : uploadingImages ? 'Uploading Photos...' : 'Publish Listing'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
};

export default AddProperty;
