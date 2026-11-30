import express from 'express';
import { uploadImages, deleteImage } from '../controllers/uploadController.js';
import { protect, authorize } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.use(protect, authorize('agent', 'admin'));

router.post('/', upload, uploadImages);
router.delete('/', deleteImage);

export default router;
