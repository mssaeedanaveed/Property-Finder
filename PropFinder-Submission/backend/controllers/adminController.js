import User from '../models/User.js';
import Property from '../models/Property.js';
import Inquiry from '../models/Inquiry.js';
import Favorite from '../models/Favorite.js';
import SavedSearch from '../models/SavedSearch.js';

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Private (admin)
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      buyers,
      agents,
      admins,
      totalProperties,
      pendingProperties,
      approvedProperties,
      rejectedProperties,
      totalInquiries,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'agent' }),
      User.countDocuments({ role: 'admin' }),
      Property.countDocuments(),
      Property.countDocuments({ status: 'pending' }),
      Property.countDocuments({ status: 'approved' }),
      Property.countDocuments({ status: 'rejected' }),
      Inquiry.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        users: { total: totalUsers, buyers, agents, admins },
        properties: {
          total: totalProperties,
          pending: pendingProperties,
          approved: approvedProperties,
          rejected: rejectedProperties,
        },
        inquiries: { total: totalInquiries },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all users (admin)
 * @route   GET /api/admin/users
 * @access  Private (admin)
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const query = {};

    // Optional role filter
    if (req.query.role) {
      query.role = req.query.role;
    }

    // Pagination
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 20);
    const skip = (page - 1) * limit;

    const total = await User.countDocuments(query);
    const users = await User.find(query).skip(skip).limit(limit).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      users,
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
 * @desc    Delete a user and their related data
 * @route   DELETE /api/admin/users/:id
 * @access  Private (admin)
 */
export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Delete all related data
    await Promise.all([
      Property.deleteMany({ agent: user._id }),
      Favorite.deleteMany({ user: user._id }),
      Inquiry.deleteMany({ $or: [{ user: user._id }, { agent: user._id }] }),
      SavedSearch.deleteMany({ user: user._id }),
    ]);

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'User and all related data deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all properties (admin, all statuses)
 * @route   GET /api/admin/properties
 * @access  Private (admin)
 */
export const getAllProperties = async (req, res, next) => {
  try {
    const query = {};

    // Optional status filter
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Pagination
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 20);
    const skip = (page - 1) * limit;

    const total = await Property.countDocuments(query);
    const properties = await Property.find(query)
      .populate('agent', 'name email phone avatar')
      .sort({ createdAt: -1 })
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
 * @desc    Update property status (approve/reject)
 * @route   PUT /api/admin/properties/:id/status
 * @access  Private (admin)
 */
export const updatePropertyStatus = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
      });
    }

    property.status = req.body.status;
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
 * @desc    Delete a property (admin)
 * @route   DELETE /api/admin/properties/:id
 * @access  Private (admin)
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

    await Property.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Property deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
