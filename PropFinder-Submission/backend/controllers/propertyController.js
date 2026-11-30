import Property from '../models/Property.js';
import cloudinary from '../config/cloudinary.js';

/**
 * @desc    Get all properties (public, approved only) with filters, sort, pagination
 * @route   GET /api/properties
 * @access  Public
 */
export const getProperties = async (req, res, next) => {
  try {
    const query = { status: 'approved' };

    // City: case-insensitive regex
    if (req.query.city) {
      query.city = { $regex: req.query.city, $options: 'i' };
    }

    // Property type: exact match
    if (req.query.propertyType) {
      query.propertyType = req.query.propertyType;
    }

    // Listing type: exact match
    if (req.query.listingType) {
      query.listingType = req.query.listingType;
    }

    // Price range
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    // Bedrooms: exact or $gte
    if (req.query.bedrooms) {
      const bedrooms = Number(req.query.bedrooms);
      if (bedrooms >= 5) {
        query.bedrooms = { $gte: bedrooms };
      } else {
        query.bedrooms = bedrooms;
      }
    }

    // Area range
    if (req.query.minArea || req.query.maxArea) {
      query.area = {};
      if (req.query.minArea) query.area.$gte = Number(req.query.minArea);
      if (req.query.maxArea) query.area.$lte = Number(req.query.maxArea);
    }

    // Text search: regex on title, city, or address
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: 'i' };
      query.$or = [
        { title: searchRegex },
        { city: searchRegex },
        { address: searchRegex },
      ];
    }

    // Sort
    let sortOption = { createdAt: -1 }; // default: newest
    if (req.query.sort === 'price_asc') {
      sortOption = { price: 1 };
    } else if (req.query.sort === 'price_desc') {
      sortOption = { price: -1 };
    } else if (req.query.sort === 'newest') {
      sortOption = { createdAt: -1 };
    }

    // Pagination
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 12);
    const skip = (page - 1) * limit;

    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .populate('agent', 'name email phone avatar')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      properties,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single property by ID with similar properties
 * @route   GET /api/properties/:id
 * @access  Public
 */
export const getProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate(
      'agent',
      'name email phone avatar'
    );

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
      });
    }

    // Find similar properties (same city or propertyType, approved, exclude current, limit 4)
    const similarProperties = await Property.find({
      _id: { $ne: property._id },
      status: 'approved',
      $or: [{ city: property.city }, { propertyType: property.propertyType }],
    })
      .populate('agent', 'name email phone avatar')
      .limit(4);

    res.status(200).json({
      success: true,
      property,
      similarProperties,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new property
 * @route   POST /api/properties
 * @access  Private (agent)
 */
export const createProperty = async (req, res, next) => {
  try {
    req.body.agent = req.user._id;
    req.body.status = 'pending';

    const property = await Property.create(req.body);

    res.status(201).json({
      success: true,
      property,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a property
 * @route   PUT /api/properties/:id
 * @access  Private (agent owner or admin)
 */
export const updateProperty = async (req, res, next) => {
  try {
    let property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
      });
    }

    // Check ownership (agent) or admin
    if (
      property.agent.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this property',
      });
    }

    // Update fields from request body
    const allowedFields = [
      'title', 'description', 'price', 'propertyType', 'listingType',
      'city', 'address', 'bedrooms', 'bathrooms', 'area', 'areaUnit',
      'amenities', 'images', 'location', 'featured',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        property[field] = req.body[field];
      }
    }

    const updatedProperty = await property.save();

    res.status(200).json({
      success: true,
      property: updatedProperty,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a property
 * @route   DELETE /api/properties/:id
 * @access  Private (agent owner or admin)
 */
export const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
      });
    }

    // Check ownership or admin
    if (
      property.agent.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this property',
      });
    }

    // Attempt to delete images from Cloudinary
    if (property.images && property.images.length > 0) {
      for (const image of property.images) {
        try {
          await cloudinary.uploader.destroy(image.publicId);
        } catch (err) {
          console.error(`Failed to delete image ${image.publicId} from Cloudinary:`, err.message);
        }
      }
    }

    await Property.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Property deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get properties for the logged-in agent
 * @route   GET /api/properties/agent/my-properties
 * @access  Private (agent)
 */
export const getAgentProperties = async (req, res, next) => {
  try {
    const query = { agent: req.user._id };

    // Optional status filter
    if (req.query.status) {
      query.status = req.query.status;
    }

    const properties = await Property.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      properties,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get featured properties
 * @route   GET /api/properties/featured
 * @access  Public
 */
export const getFeaturedProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ status: 'approved', featured: true })
      .populate('agent', 'name email phone avatar')
      .limit(8);

    res.status(200).json({
      success: true,
      properties,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get recent properties
 * @route   GET /api/properties/recent
 * @access  Public
 */
export const getRecentProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ status: 'approved' })
      .sort({ createdAt: -1 })
      .populate('agent', 'name email phone avatar')
      .limit(8);

    res.status(200).json({
      success: true,
      properties,
    });
  } catch (error) {
    next(error);
  }
};
