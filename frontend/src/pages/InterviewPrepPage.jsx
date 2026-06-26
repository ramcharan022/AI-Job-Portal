import React, { useState } from 'react';
import API from '../utils/api';
import {
  Brain,
  MessageSquare,
  Sparkles,
  ChevronRight,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Play,
  RotateCcw,
} from 'lucide-react';

const InterviewPrepPage = () => {
  const [type, setType] = useState('Technical'); // Technical, HR, Coding
  const [jobDescription, setJobDescription] = useState('');
  
  // Active session status
  const [session, setSession] = useState(null); // { id, questions: [] }
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');

  // Loader & message states
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [questionFeedback, setQuestionFeedback] = useState(null); // { score, feedback }

  // Complete report card status
  const [completedReport, setCompletedReport] = useState(null); // { score, feedback }

  // Start interview API
  const handleStartSession = async () => {
    setLoading(true);
    setCompletedReport(null);
    setQuestionFeedback(null);
    setCurrentIdx(0);
    setAnswer('');
    
    try {
      const { data } = await API.post('/ai/interview/start', { type, jobDescription });
      setSession({
        id: data.interviewId,
        questions: data.questions,
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Error generating interview session. Ensure you have loaded your profile details.');
    } finally {
      setLoading(false);
    }
  };

  // Submit single answer
  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;
    setEvaluating(true);
    try {
      const { data } = await API.post(`/ai/interview/${session.id}/answer`, {
        questionIndex: currentIdx,
        answer,
      });
      setQuestionFeedback({
        score: data.score,
        feedback: data.feedback,
      });
    } catch (err) {
      alert('Error submitting answer');
    } finally {
      setEvaluating(false);
    }
  };

  // Go to next question
  const handleNext = () => {
    setQuestionFeedback(null);
    setAnswer('');
    setCurrentIdx(currentIdx + 1);
  };

  // Finalize full interview
  const handleFinalizeSession = async () => {
    setEvaluating(true);
    try {
      const { data } = await API.post(`/ai/interview/${session.id}/complete`);
      setCompletedReport({
        score: data.score,
        feedback: data.feedback,
      });
      setSession(null);
    } catch (error) {
      alert('Error completing session');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8 relative">
      <div className="gradient-bg"></div>

      {/* Header */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-4xl font-extrabold text-slate-100 flex items-center gap-2">
          <Brain className="h-9 w-9 text-indigo-400 animate-pulse-slow" />
          AI Mock Interview Prep
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Practice with generative questions and receive instant constructive grades on answers
        </p>
      </div>

      {/* Configuration Stage */}
      {!session && !completedReport && (
        <div className="glass-card rounded-2xl p-8 border border-slate-800 space-y-6 max-w-2xl mx-auto">
          <h3 className="text-lg font-bold text-slate-200">Configure Interview Simulator</h3>

          {/* Type picker */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Category</label>
            <div className="grid grid-cols-3 gap-3">
              {['Technical', 'HR', 'Coding'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setType(cat)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                    type === cat
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Optional job desc */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              Target Job Description (Optional)
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows="4"
              className="w-full px-4 py-2.5 rounded-xl glass-input text-xs leading-relaxed"
              placeholder="Paste a specific job description to generate contextual questions..."
            />
          </div>

          <button
            onClick={handleStartSession}
            disabled={loading}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-850 text-white rounded-xl shadow-lg font-bold transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Generating custom questions...</span>
              </>
            ) : (
              <>
                <Play className="h-4.5 w-4.5 fill-current" />
                <span>Start Simulation</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Active Interview Session Form */}
      {session && (
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* Progress bar */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-2">
            <span>Question {currentIdx + 1} of {session.questions.length}</span>
            <span className="uppercase tracking-wider text-indigo-400 font-bold">{type} Mode</span>
          </div>
          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
            <div
              className="bg-indigo-500 h-full transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / session.questions.length) * 100}%` }}
            />
          </div>

          {/* Question card */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-wider block">
              Topic: {session.questions[currentIdx].topic || 'General'}
            </span>
            <h3 className="text-base font-bold text-slate-200 leading-relaxed">
              {session.questions[currentIdx].question}
            </h3>

            <textarea
              value={answer}
              disabled={questionFeedback !== null}
              onChange={(e) => setAnswer(e.target.value)}
              rows="5"
              className="w-full px-4 py-3 rounded-xl glass-input text-xs leading-relaxed"
              placeholder="Type your structured answer here..."
            />

            {/* Answer feedback response report */}
            {questionFeedback && (
              <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200">AI Score Grade:</span>
                  <span className="text-sm font-black text-indigo-400">{questionFeedback.score}/100</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-light">
                  {questionFeedback.feedback}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              {questionFeedback === null ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={evaluating || !answer.trim()}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-850 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5"
                >
                  {evaluating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Grading response...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Submit Answer</span>
                    </>
                  )}
                </button>
              ) : currentIdx < session.questions.length - 1 ? (
                <button
                  onClick={handleNext}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1"
                >
                  <span>Next Question</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={handleFinalizeSession}
                  disabled={evaluating}
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-850 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5"
                >
                  {evaluating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Finalizing report...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      <span>Finalize & Grade Interview</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Completed Session Report card */}
      {completedReport && (
        <div className="glass-card rounded-2xl p-8 border border-slate-800 max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="h-12 w-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto text-xl">
              ✓
            </span>
            <h3 className="text-2xl font-black text-slate-100">Mock Session Completed</h3>
            <p className="text-xs text-slate-400">Review your final report card and evaluations</p>
          </div>

          <div className="flex items-center justify-center gap-4 py-4 border-y border-slate-800/80">
            <div className="text-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Average Grade</span>
              <span className="text-4xl font-black text-indigo-400">{completedReport.score}%</span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">
              Actionable AI Feedback
            </span>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 text-xs text-slate-300 leading-relaxed font-light whitespace-pre-line">
              {completedReport.feedback}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={handleStartSession}
              className="px-5 py-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Retry Simulation</span>
            </button>
            <button
              onClick={() => setCompletedReport(null)}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg transition"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewPrepPage;
