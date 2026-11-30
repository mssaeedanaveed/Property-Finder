import SavedSearch from '../models/SavedSearch.js';

/**
 * @desc    Get user's saved searches
 * @route   GET /api/saved-searches
 * @access  Private
 */
export const getSavedSearches = async (req, res, next) => {
  try {
    const savedSearches = await SavedSearch.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      savedSearches,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a saved search
 * @route   POST /api/saved-searches
 * @access  Private
 */
export const createSavedSearch = async (req, res, next) => {
  try {
    const { name, filters } = req.body;

    const savedSearch = await SavedSearch.create({
      user: req.user._id,
      name,
      filters,
    });

    res.status(201).json({
      success: true,
      savedSearch,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a saved search
 * @route   DELETE /api/saved-searches/:id
 * @access  Private
 */
export const deleteSavedSearch = async (req, res, next) => {
  try {
    const savedSearch = await SavedSearch.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!savedSearch) {
      return res.status(404).json({
        success: false,
        message: 'Saved search not found',
      });
    }

    await SavedSearch.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Saved search deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
