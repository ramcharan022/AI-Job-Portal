import mongoose from 'mongoose';

const skillGapSchema = new mongoose.Schema({
  missingSkills: [String],
  roadmap: [
    {
      step: Number,
      title: String,
      description: String,
    },
  ],
  recommendedCourses: [
    {
      name: String,
      platform: String,
      link: String,
    },
  ],
});

const applicationSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    resumeUrl: { type: String, required: true },
    status: {
      type: String,
      enum: ['applied', 'reviewing', 'shortlisted', 'rejected'],
      default: 'applied',
    },
    matchScore: { type: Number, default: 0 },
    matchExplanation: String,
    strengths: [String],
    weaknesses: [String],
    skillGap: skillGapSchema,
    feedback: String,
  },
  { timestamps: true }
);

const Application = mongoose.model('Application', applicationSchema);
export default Application;
