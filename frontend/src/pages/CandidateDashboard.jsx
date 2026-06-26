import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import {
  FileText,
  Briefcase,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  Award,
  Loader2,
  ListRestart,
  BookOpen,
} from 'lucide-react';

const CandidateDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeRoadmapApp, setActiveRoadmapApp] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await API.get('/dashboards/candidate');
      setData(res.data);
      
      // Auto select first application with roadmap to display
      const withRoadmap = res.data.applications.find(
        (app) => app.skillGap && app.skillGap.roadmap && app.skillGap.roadmap.length > 0
      );
      if (withRoadmap) {
        setActiveRoadmapApp(withRoadmap);
      }
    } catch (error) {
      console.error('Error fetching candidate dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-2">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400">Loading your candidate hub...</span>
      </div>
    );
  }

  const { stats, applications, interviews, savedJobs, atsScore } = data;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8 relative">
      <div className="gradient-bg"></div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-100">Candidate Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">
            Track your matching jobs, custom roadmaps, and mock interview preparations
          </p>
        </div>
        <Link
          to="/jobs"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg transition"
        >
          Explore Open Jobs
        </Link>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Applied', val: stats.totalApplications, color: 'text-indigo-400' },
          { label: 'Shortlisted', val: stats.shortlisted, color: 'text-emerald-400' },
          { label: 'Under Review', val: stats.reviewing, color: 'text-amber-400' },
          { label: 'ATS Quality Score', val: `${atsScore}%`, color: 'text-purple-400' },
        ].map((card, i) => (
          <div key={i} className="glass-card rounded-2xl p-5 border border-slate-800/80">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {card.label}
            </span>
            <span className={`text-3xl font-black block mt-2 ${card.color}`}>{card.val}</span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Side (Applications & Interviews) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Applications list */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800">
            <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Briefcase className="h-5 w-5 text-indigo-400" />
              Active Applications
            </h3>

            {applications.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                You haven't submitted any applications yet.{' '}
                <Link to="/jobs" className="text-indigo-400 underline font-semibold">
                  Browse jobs
                </Link>
              </p>
            ) : (
              <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1">
                {applications.map((app) => (
                  <div
                    key={app._id}
                    className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-slate-200">{app.jobId.title}</h4>
                      <p className="text-[10px] text-slate-400">{app.jobId.company} &bull; {app.jobId.location}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <span
                          className={`text-[9px] uppercase font-black px-2 py-0.5 rounded ${
                            app.status === 'shortlisted'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : app.status === 'rejected'
                              ? 'bg-red-500/10 text-red-400'
                              : app.status === 'reviewing'
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'bg-indigo-500/10 text-indigo-400'
                          }`}
                        >
                          {app.status}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Match Score: <span className="font-bold text-slate-200">{app.matchScore}%</span>
                        </span>
                      </div>
                    </div>

                    {app.skillGap?.roadmap?.length > 0 && (
                      <button
                        onClick={() => setActiveRoadmapApp(app)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition ${
                          activeRoadmapApp?._id === app._id
                            ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        Roadmap
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Mock Interviews History */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800">
            <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Calendar className="h-5 w-5 text-indigo-400" />
              AI Mock Interviews
            </h3>

            {interviews.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No mock interviews completed yet.{' '}
                <Link to="/interview-prep" className="text-indigo-400 underline font-semibold">
                  Start mock session
                </Link>
              </p>
            ) : (
              <div className="space-y-4 max-h-[30vh] overflow-y-auto pr-1">
                {interviews.map((int) => (
                  <div
                    key={int._id}
                    className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center justify-between gap-4"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-slate-200">{int.type} Interview</h4>
                      <p className="text-[10px] text-slate-400">
                        Completed: {new Date(int.updatedAt).toLocaleDateString()}
                      </p>
                      <span className="text-[10px] block mt-1.5 text-slate-400 font-light line-clamp-1">
                        AI Feedback: {int.feedback}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-400 block">Score</span>
                      <span className="text-lg font-black text-indigo-400">{int.score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Side (Roadmaps & Saved Jobs) */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Skill Gap Roadmap */}
          {activeRoadmapApp && (
            <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-5">
              <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2 border-b border-slate-800 pb-2">
                <TrendingUp className="h-5 w-5 text-indigo-400 animate-pulse-slow" />
                Skill Gap Roadmap
              </h3>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500">Target Role</span>
                <h4 className="text-sm font-bold text-slate-200 leading-tight">
                  {activeRoadmapApp.jobId.title}
                </h4>
              </div>

              {/* Steps timeline */}
              <div className="space-y-4 pr-1 max-h-[35vh] overflow-y-auto">
                {activeRoadmapApp.skillGap.roadmap.map((step, idx) => (
                  <div key={idx} className="relative pl-6 border-l border-indigo-900/60 pb-1">
                    <span className="absolute left-[-9px] top-0 h-4.5 w-4.5 bg-indigo-600 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                      {step.step || idx + 1}
                    </span>
                    <h5 className="text-xs font-bold text-slate-200">{step.title}</h5>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-light mt-1">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Recommended Courses */}
              {activeRoadmapApp.skillGap.recommendedCourses?.length > 0 && (
                <div className="space-y-3 pt-3 border-t border-slate-850">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">
                    Recommended Learning
                  </span>
                  <div className="space-y-2">
                    {activeRoadmapApp.skillGap.recommendedCourses.map((crs, idx) => (
                      <a
                        key={idx}
                        href={crs.link}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-lg bg-indigo-950/10 hover:bg-indigo-950/20 border border-indigo-900/30 hover:border-indigo-500/40 flex items-start gap-2.5 transition text-left group"
                      >
                        <BookOpen className="h-4.5 w-4.5 text-indigo-400 mt-0.5" />
                        <div>
                          <h6 className="text-[11px] font-semibold text-slate-200 group-hover:text-indigo-400 transition leading-tight">
                            {crs.name}
                          </h6>
                          <span className="text-[9px] text-indigo-400 uppercase font-medium mt-1 block">
                            {crs.platform}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Bookmarked Jobs */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800">
            <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Award className="h-5 w-5 text-indigo-400" />
              Saved Jobs
            </h3>

            {savedJobs.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No saved jobs yet.</p>
            ) : (
              <div className="space-y-3 max-h-[25vh] overflow-y-auto pr-1">
                {savedJobs.map((job) => (
                  <div
                    key={job._id}
                    className="p-3 rounded-xl bg-slate-950/30 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">{job.title}</h4>
                      <span className="text-[10px] text-slate-400">{job.company}</span>
                    </div>
                    <Link
                      to="/jobs"
                      className="p-1.5 bg-slate-900 hover:bg-slate-800 text-indigo-400 rounded-lg transition"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default CandidateDashboard;
