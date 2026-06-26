import mongoose from 'mongoose';

const interviewQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  topic: String,
  type: { type: String, enum: ['Technical', 'HR', 'Coding'] },
  sampleAnswer: String,
});

const interviewAnswerSchema = new mongoose.Schema({
  questionIndex: Number,
  question: String,
  answer: String,
});

const interviewSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
    },
    type: {
      type: String,
      enum: ['Technical', 'HR', 'Coding'],
      default: 'Technical',
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    dateTime: Date,
    questions: [interviewQuestionSchema],
    answers: [interviewAnswerSchema],
    feedback: String,
    score: { type: Number, default: 0 },
    link: String,
  },
  { timestamps: true }
);

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
