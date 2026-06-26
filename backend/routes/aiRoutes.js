import express from 'express';
import {
  startMockInterview,
  submitInterviewAnswer,
  completeInterview,
  getCareerAdvisorSuggestions,
  chatWithAdvisor,
} from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/interview/start', protect, authorize('candidate'), startMockInterview);
router.post('/interview/:id/answer', protect, authorize('candidate'), submitInterviewAnswer);
router.post('/interview/:id/complete', protect, authorize('candidate'), completeInterview);
router.get('/career/advisor', protect, authorize('candidate'), getCareerAdvisorSuggestions);
router.post('/career/chat', protect, authorize('candidate'), chatWithAdvisor);

export default router;
