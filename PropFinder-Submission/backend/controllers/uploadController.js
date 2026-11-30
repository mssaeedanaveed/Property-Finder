import cloudinary from '../config/cloudinary.js';

/**
 * @desc    Upload images (uses multer-cloudinary middleware)
 * @route   POST /api/upload
 * @access  Private (agent)
 */
export const uploadImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No images uploaded',
      });
    }

    const images = req.files.map((file) => ({
      url: file.path,
      publicId: file.filename,
    }));

    res.status(200).json({
      success: true,
      images,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an image from Cloudinary
 * @route   DELETE /api/upload
 * @access  Private (agent)
 */
export const deleteImage = async (req, res, next) => {
  try {
    const { publicId } = req.body;

    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: 'publicId is required',
      });
    }

    await cloudinary.uploader.destroy(publicId);

    res.status(200).json({
      success: true,
      message: 'Image deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
