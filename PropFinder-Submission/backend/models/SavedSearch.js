import mongoose from 'mongoose';

const savedSearchSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    name: {
      type: String,
      required: [true, 'Search name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    filters: {
      city: { type: String, default: '' },
      propertyType: { type: String, default: '' },
      listingType: { type: String, default: '' },
      minPrice: { type: Number, default: 0 },
      maxPrice: { type: Number, default: 0 },
      bedrooms: { type: Number, default: 0 },
      minArea: { type: Number, default: 0 },
      maxArea: { type: Number, default: 0 },
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

const SavedSearch = mongoose.model('SavedSearch', savedSearchSchema);

export default SavedSearch;
