import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import MapComponent from '../../components/MapComponent';
import LoadingSpinner from '../../components/LoadingSpinner';
import API from '../../services/api';
import {
  Upload,
  X,
  MapPin,
  Check,
  Building2,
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

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    propertyType: 'house',
    listingType: 'sale',
    city: '',
    address: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
    areaUnit: 'sqft',
  });

  const [amenities, setAmenities] = useState([]);
  const [customAmenity, setCustomAmenity] = useState('');
  const [images, setImages] = useState([]);
  const [location, setLocation] = useState({ lat: 33.6844, lng: 72.9868 });

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/properties/${id}`);
        if (res.data.success) {
          const prop = res.data.property;
          setFormData({
            title: prop.title || '',
            description: prop.description || '',
            price: prop.price?.toString() || '',
            propertyType: prop.propertyType || 'house',
            listingType: prop.listingType || 'sale',
            city: prop.city || '',
            address: prop.address || '',
            bedrooms: prop.bedrooms?.toString() || '0',
            bathrooms: prop.bathrooms?.toString() || '0',
            area: prop.area?.toString() || '',
            areaUnit: prop.areaUnit || 'sqft',
          });
          setAmenities(prop.amenities || []);
          setImages(prop.images || []);

          if (prop.location?.coordinates && prop.location.coordinates.length >= 2) {
            setLocation({
              lat: prop.location.coordinates[1],
              lng: prop.location.coordinates[0],
            });
          }
        }
      } catch (err) {
        toast.error('Failed to load property');
        navigate('/agent/properties');
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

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
    files.forEach((file) => uploadData.append('images', file));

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
          toast.success(`${validPhotos.length} image(s) uploaded successfully`);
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (uploadingImages) {
      toast.error('Please wait until photos finish uploading.');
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
          coordinates: [location.lng, location.lat],
        },
      };

      const res = await API.put(`/properties/${id}`, payload);
      if (res.data.success) {
        toast.success('Property updated successfully!');
        navigate('/agent/properties');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update property');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Edit Property">
        <LoadingSpinner text="Loading property details..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Edit Property Listing"
      subtitle={`Updating: ${formData.title}`}
    >
      <form onSubmit={handleSubmit} className="max-w-4xl space-y-8 pb-12">
        {/* Basic Details */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            1. Basic Property Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#0d9488]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <select
                value={formData.propertyType}
                onChange={(e) => handleInputChange('propertyType', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="house">House / Villa</option>
                <option value="apartment">Apartment</option>
                <option value="commercial">Commercial</option>
                <option value="plot">Plot</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Listing Type *</label>
              <select
                value={formData.listingType}
                onChange={(e) => handleInputChange('listingType', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              >
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description *</label>
              <textarea
                rows={4}
                required
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Pricing & Area */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            2. Price & Dimension Specifications
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price (PKR) *</label>
              <input
                type="number"
                required
                value={formData.price}
                onChange={(e) => handleInputChange('price', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Area *</label>
              <input
                type="number"
                required
                value={formData.area}
                onChange={(e) => handleInputChange('area', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bedrooms</label>
              <input
                type="number"
                value={formData.bedrooms}
                onChange={(e) => handleInputChange('bedrooms', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bathrooms</label>
              <input
                type="number"
                value={formData.bathrooms}
                onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Location & Map */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            3. Location & Coordinates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
              <input
                type="text"
                required
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Address *</label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>
          </div>

          <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-200">
            <MapComponent
              isPicker={true}
              pickerCoords={location}
              onLocationSelect={(lat, lng) => setLocation({ lat, lng })}
              height="100%"
            />
          </div>
        </div>

        {/* Photos */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            4. Photos ({images.length})
          </h2>
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center cursor-pointer relative bg-slate-50/50">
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
              {uploadingImages ? 'Uploading photos to Cloudinary...' : 'Upload additional property photos'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Supports JPG, PNG, WEBP (Max 5MB each)</p>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-2">
              {images.map((img, idx) => (
                <div key={idx} className="relative rounded-xl overflow-hidden aspect-4/3 bg-slate-100 border">
                  <img src={img.url} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate('/agent/properties')}
            className="px-6 py-3 border border-slate-200 rounded-xl text-xs font-bold text-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || uploadingImages}
            className="px-8 py-3 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50"
          >
            {submitting ? 'Saving Changes...' : uploadingImages ? 'Uploading Photos...' : 'Save Updates'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
};

export default EditProperty;
