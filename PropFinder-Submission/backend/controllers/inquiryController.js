import Inquiry from '../models/Inquiry.js';
import Property from '../models/Property.js';

/**
 * @desc    Create an inquiry (guests can also inquire)
 * @route   POST /api/inquiries
 * @access  Public
 */
export const createInquiry = async (req, res, next) => {
  try {
    const { name, email, phone, message, propertyId } = req.body;

    // Find the property to get the agent
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found',
      });
    }

    const inquiryData = {
      name,
      email,
      phone,
      message,
      property: propertyId,
      agent: property.agent,
    };

    // If user is authenticated, attach user id
    if (req.user) {
      inquiryData.user = req.user._id;
    }

    const inquiry = await Inquiry.create(inquiryData);

    res.status(201).json({
      success: true,
      inquiry,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get inquiries for the logged-in agent
 * @route   GET /api/inquiries/agent
 * @access  Private (agent)
 */
export const getAgentInquiries = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find({ agent: req.user._id })
      .populate('property', 'title images price')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      inquiries,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get inquiries for the logged-in user
 * @route   GET /api/inquiries/user
 * @access  Private
 */
export const getUserInquiries = async (req, res, next) => {
  try {
    const inquiries = await Inquiry.find({ user: req.user._id })
      .populate('property', 'title price')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      inquiries,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update inquiry status
 * @route   PUT /api/inquiries/:id/status
 * @access  Private (agent)
 */
export const updateInquiryStatus = async (req, res, next) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: 'Inquiry not found',
      });
    }

    // Check that the agent owns this inquiry
    if (inquiry.agent.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this inquiry',
      });
    }

    inquiry.status = req.body.status;
    const updatedInquiry = await inquiry.save();

    res.status(200).json({
      success: true,
      inquiry: updatedInquiry,
    });
  } catch (error) {
    next(error);
  }
};
