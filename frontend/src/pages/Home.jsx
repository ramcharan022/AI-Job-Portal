import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Brain, Cpu, Award, Zap, FileText, CheckCircle2, ChevronRight } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="relative pt-12 pb-24 px-6 overflow-hidden">
      {/* Background radial effects */}
      <div className="gradient-bg"></div>

      {/* Hero Section */}
      <div className="max-w-5xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-bold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full">
          <Zap className="h-3 w-3" />
          <span>Generative AI-Powered Candidate Matching</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
          Next-Gen AI <br className="hidden md:block" />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
            Recruitment Platform
          </span>
        </h1>

        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto font-light leading-relaxed">
          Skip keyword matching. Harness Generative AI to parse resumes, predict ATS compatibility, test with mock interviews, and reveal personalized skill gaps.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          {user ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-2 px-6 py-3.5 font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
            >
              Go to Dashboard
              <ArrowRight className="h-5 w-5" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="flex items-center gap-2 px-6 py-3.5 font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
              >
                Get Started
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 font-bold bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/80 text-slate-200 rounded-xl transition"
              >
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Highlights Grid */}
      <div className="max-w-6xl mx-auto mt-28 grid md:grid-cols-4 gap-6">
        {[
          { label: 'ATS Score Predictor', desc: 'Scan resumes for missing keywords, density, and formatting gaps instantly.' },
          { label: 'Semantic Matching', desc: 'Match candidates to target descriptions using Gemini meaning context.' },
          { label: 'AI Mock Interviews', desc: 'Pre-screen or prepare with realistic technical and HR chatbots.' },
          { label: 'Blind Recruiting', desc: 'Mask demographics to focus screening purely on skills and projects.' }
        ].map((feat, index) => (
          <div key={index} className="glass-card rounded-2xl p-6 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-indigo-500 to-pink-500 rounded-r opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <h3 className="font-bold text-lg text-slate-100 mb-2">{feat.label}</h3>
            <p className="text-sm text-slate-400 font-light leading-relaxed">{feat.desc}</p>
          </div>
        ))}
      </div>

      {/* Portal Stats Banner */}
      <div className="max-w-6xl mx-auto mt-24 glass rounded-3xl p-8 md:p-12 relative overflow-hidden border border-slate-800">
        <div className="absolute -right-24 -bottom-24 w-96 h-96 bg-purple-500/10 blur-[100px] rounded-full"></div>
        
        <div className="grid md:grid-cols-3 gap-8 md:gap-4 text-center md:divide-x md:divide-slate-800">
          <div>
            <span className="block text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-indigo-600">
              94%
            </span>
            <span className="text-slate-400 text-sm block mt-2 font-medium">Hiring Match Accuracy</span>
          </div>
          <div>
            <span className="block text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
              5,000+
            </span>
            <span className="text-slate-400 text-sm block mt-2 font-medium">Resumes Scanned & Analyzed</span>
          </div>
          <div>
            <span className="block text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-pink-600">
              10x
            </span>
            <span className="text-slate-400 text-sm block mt-2 font-medium">Faster Recruiter Screening</span>
          </div>
        </div>
      </div>

      {/* Advanced Call-out banner */}
      <div className="max-w-5xl mx-auto mt-24 flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-2xl glass-card border border-slate-800/80">
        <div className="flex items-center gap-4">
          <Brain className="h-10 w-10 text-indigo-400" />
          <div>
            <h4 className="font-bold text-slate-200">Want to test your limits?</h4>
            <p className="text-xs text-slate-400">Launch a mock technical interview right now to score your skills feedback.</p>
          </div>
        </div>
        <Link
          to="/interview-prep"
          className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition group"
        >
          <span>Launch prep simulator</span>
          <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

    </div>
  );
};

export default Home;
