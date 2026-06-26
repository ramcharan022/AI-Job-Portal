import express from 'express';
import {
  createJob,
  updateJob,
  deleteJob,
  getJobs,
  getJobById,
  applyJob,
  bookmarkJob,
} from '../controllers/jobController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('recruiter', 'admin'), createJob)
  .get(getJobs);

router.route('/:id')
  .get(getJobById)
  .put(protect, authorize('recruiter', 'admin'), updateJob)
  .delete(protect, authorize('recruiter', 'admin'), deleteJob);

router.post('/:id/apply', protect, authorize('candidate'), applyJob);
router.post('/:id/bookmark', protect, authorize('candidate'), bookmarkJob);

export default router;
