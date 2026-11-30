import Favorite from '../models/Favorite.js';

/**
 * @desc    Get user's favorite properties
 * @route   GET /api/favorites
 * @access  Private
 */
export const getFavorites = async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id }).populate({
      path: 'property',
      populate: {
        path: 'agent',
        select: 'name email phone avatar',
      },
    });

    res.status(200).json({
      success: true,
      favorites,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a property to favorites
 * @route   POST /api/favorites
 * @access  Private
 */
export const addFavorite = async (req, res, next) => {
  try {
    const { propertyId } = req.body;

    // Check if already favorited
    const existing = await Favorite.findOne({
      user: req.user._id,
      property: propertyId,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Property is already in your favorites',
      });
    }

    const favorite = await Favorite.create({
      user: req.user._id,
      property: propertyId,
    });

    res.status(201).json({
      success: true,
      favorite,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove a property from favorites
 * @route   DELETE /api/favorites/:propertyId
 * @access  Private
 */
export const removeFavorite = async (req, res, next) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      user: req.user._id,
      property: req.params.propertyId,
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Property removed from favorites',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check if a property is favorited by user
 * @route   GET /api/favorites/check/:propertyId
 * @access  Private
 */
export const checkFavorite = async (req, res, next) => {
  try {
    const favorite = await Favorite.findOne({
      user: req.user._id,
      property: req.params.propertyId,
    });

    res.status(200).json({
      success: true,
      isFavorite: !!favorite,
    });
  } catch (error) {
    next(error);
  }
};
