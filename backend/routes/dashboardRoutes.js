import express from 'express';
import {
  getCandidateDashboard,
  getRecruiterDashboard,
  getJobApplicantRankings,
  updateApplicationStatus,
  getAdminDashboard,
} from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/candidate', protect, authorize('candidate'), getCandidateDashboard);
router.get('/recruiter', protect, authorize('recruiter'), getRecruiterDashboard);
router.get('/recruiter/job/:jobId/rankings', protect, authorize('recruiter'), getJobApplicantRankings);
router.put('/application/:id/status', protect, authorize('recruiter'), updateApplicationStatus);
router.get('/admin', protect, authorize('admin'), getAdminDashboard);

export default router;
