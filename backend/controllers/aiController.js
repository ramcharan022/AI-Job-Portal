import Interview from '../models/Interview.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import {
  generateInterviewQuestions,
  evaluateInterviewResponse,
  getCareerSuggestions,
  chatCareerAdvisor,
} from '../utils/geminiService.js';

/**
 * @desc    Start/Generate a mock interview session
 * @route   POST /api/ai/interview/start
 * @access  Private (Candidate)
 */
export const startMockInterview = async (req, res) => {
  const { type, jobDescription } = req.body; // type: Technical, HR, Coding

  try {
    const candidate = await User.findById(req.user._id);
    if (!candidate || !candidate.profile) {
      return res.status(400).json({ message: 'Profile details not found. Please upload a resume first.' });
    }

    const skills = candidate.profile.skills || [];
    const jobDescText = jobDescription || 'Standard Entry Level Software Engineering Position';

    // 1. Generate questions
    const generatedQuestions = await generateInterviewQuestions(skills, jobDescText, type || 'Technical');

    // 2. Save session in DB
    const interview = await Interview.create({
      candidateId: req.user._id,
      type: type || 'Technical',
      status: 'scheduled',
      questions: generatedQuestions,
      answers: [],
      score: 0,
      feedback: 'Interview session generated. Waiting for answers.',
    });

    res.status(201).json({
      interviewId: interview._id,
      type: interview.type,
      questions: interview.questions.map((q, idx) => ({
        index: idx,
        question: q.question,
        topic: q.topic,
      })),
    });
  } catch (error) {
    console.error('Start Interview Error:', error);
    res.status(500).json({ message: 'Server error generating interview' });
  }
};

/**
 * @desc    Submit answer to a specific interview question
 * @route   POST /api/ai/interview/:id/answer
 * @access  Private (Candidate)
 */
export const submitInterviewAnswer = async (req, res) => {
  const { questionIndex, answer } = req.body;

  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({ message: 'Interview session not found' });
    }

    if (questionIndex < 0 || questionIndex >= interview.questions.length) {
      return res.status(400).json({ message: 'Invalid question index' });
    }

    const questionObj = interview.questions[questionIndex];

    // Evaluate answer with Gemini
    const evaluation = await evaluateInterviewResponse(questionObj.question, answer);

    // Save answer
    const existingAnswerIdx = interview.answers.findIndex((a) => a.questionIndex === questionIndex);
    if (existingAnswerIdx > -1) {
      interview.answers[existingAnswerIdx].answer = answer;
    } else {
      interview.answers.push({
        questionIndex,
        question: questionObj.question,
        answer,
      });
    }

    await interview.save();

    res.json({
      questionIndex,
      score: evaluation.score,
      feedback: evaluation.feedback,
    });
  } catch (error) {
    console.error('Submit Answer Error:', error);
    res.status(500).json({ message: 'Server error evaluating answer' });
  }
};

/**
 * @desc    Complete and grade the mock interview session
 * @route   POST /api/ai/interview/:id/complete
 * @access  Private (Candidate)
 */
export const completeInterview = async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);

    if (!interview) {
      return res.status(404).json({ message: 'Interview session not found' });
    }

    if (interview.answers.length === 0) {
      return res.status(400).json({ message: 'Cannot complete session with zero submitted answers.' });
    }

    // 1. Evaluate all responses to compile scores
    let totalScore = 0;
    const evaluations = [];

    for (let i = 0; i < interview.answers.length; i++) {
      const ans = interview.answers[i];
      const evaluation = await evaluateInterviewResponse(ans.question, ans.answer);
      totalScore += evaluation.score;
      evaluations.push(`Q: ${ans.question}\nYour Answer: ${ans.answer}\nScore: ${evaluation.score}/100\nFeedback: ${evaluation.feedback}`);
    }

    const avgScore = Math.round(totalScore / interview.answers.length);

    interview.status = 'completed';
    interview.score = avgScore;
    interview.feedback = `Interview completed. Average Score: ${avgScore}%\n\nDetailed breakdown:\n` + evaluations.join('\n\n');

    await interview.save();

    // Create Notification
    await Notification.create({
      userId: req.user._id,
      message: `Completed a mock ${interview.type} interview session. Score: ${avgScore}%`,
      type: 'interview',
    });

    res.json({
      status: interview.status,
      score: interview.score,
      feedback: interview.feedback,
    });
  } catch (error) {
    console.error('Complete Interview Error:', error);
    res.status(500).json({ message: 'Server error finalizing interview' });
  }
};

/**
 * @desc    Get AI career suggestions & advisor details
 * @route   GET /api/ai/career/advisor
 * @access  Private (Candidate)
 */
export const getCareerAdvisorSuggestions = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user || !user.profile) {
      return res.status(400).json({ message: 'Candidate profile data not found' });
    }

    const profileText = `
      Skills: ${user.profile.skills.join(', ')}
      Bio: ${user.profile.bio}
      Experience: ${JSON.stringify(user.profile.experience)}
    `;

    const advice = await getCareerSuggestions(profileText);
    res.json(advice);
  } catch (error) {
    console.error('Get Career Advice Error:', error);
    res.status(500).json({ message: 'Server error obtaining career suggestions' });
  }
};

/**
 * @desc    Interactive chat with Career Advisor
 * @route   POST /api/ai/career/chat
 * @access  Private (Candidate)
 */
export const chatWithAdvisor = async (req, res) => {
  const { history, message } = req.body; // history: Array of { role: 'user'|'model', text: string }

  try {
    const reply = await chatCareerAdvisor(history || [], message);
    res.json({ reply });
  } catch (error) {
    console.error('Advisor Chat Error:', error);
    res.status(500).json({ message: 'Server error from career chatbot' });
  }
};
