import express from 'express';
import {
  createInquiry,
  getAgentInquiries,
  getUserInquiries,
  updateInquiryStatus,
} from '../controllers/inquiryController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Optional auth helper to attach user if token present for inquiry creation
const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    return protect(req, res, next);
  }
  next();
};

// Public or Authenticated inquiry creation
router.post('/', optionalAuth, createInquiry);

// Agent views inquiries
router.get('/agent', protect, authorize('agent', 'admin'), getAgentInquiries);

// User views inquiries submitted
router.get('/user', protect, getUserInquiries);

// Agent updates status (read / responded)
router.put('/:id/status', protect, authorize('agent', 'admin'), updateInquiryStatus);

export default router;
