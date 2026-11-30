import express from 'express';
import {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getAgentProperties,
  getFeaturedProperties,
  getRecentProperties,
} from '../controllers/propertyController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getProperties);
router.get('/featured', getFeaturedProperties);
router.get('/recent', getRecentProperties);

// Agent specific properties route (must be before /:id)
router.get('/agent/my-properties', protect, authorize('agent', 'admin'), getAgentProperties);

// Single property details
router.get('/:id', getProperty);

// Protected routes (Agent / Admin)
router.post('/', protect, authorize('agent', 'admin'), createProperty);
router.put('/:id', protect, authorize('agent', 'admin'), updateProperty);
router.delete('/:id', protect, authorize('agent', 'admin'), deleteProperty);

export default router;
