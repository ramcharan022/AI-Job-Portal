import express from 'express';
import { uploadResume, getResumeAnalysis } from '../controllers/resumeController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/upload', protect, authorize('candidate'), upload.single('resume'), uploadResume);
router.get('/analysis', protect, authorize('candidate'), getResumeAnalysis);

export default router;
