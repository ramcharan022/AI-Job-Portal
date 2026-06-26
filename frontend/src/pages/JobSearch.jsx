import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import {
  Search,
  MapPin,
  Briefcase,
  Layers,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

const JobSearch = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savedJobs, setSavedJobs] = useState([]);
  
  // Search state
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [skills, setSkills] = useState('');

  // Applied map
  const [appliedJobs, setAppliedJobs] = useState({});
  const [applyingId, setApplyingId] = useState(null);

  // Application Match Result Dialog
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchData, setMatchData] = useState(null);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/jobs', {
        params: { keyword, location, type, skills },
      });
      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStatus = async () => {
    if (!user) return;
    try {
      // Fetch candidate dashboard details to find which jobs are already applied or bookmarked
      const { data } = await API.get('/dashboards/candidate');
      setSavedJobs(data.savedJobs.map((j) => j._id));
      
      const appliedMap = {};
      data.applications.forEach((app) => {
        appliedMap[app.jobId._id] = {
          status: app.status,
          matchScore: app.matchScore,
          explanation: app.matchExplanation,
          strengths: app.strengths,
          weaknesses: app.weaknesses,
          skillGap: app.skillGap,
        };
      });
      setAppliedJobs(appliedMap);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchUserStatus();
  }, [user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleClearFilters = () => {
    setKeyword('');
    setLocation('');
    setType('');
    setSkills('');
    setTimeout(fetchJobs, 50);
  };

  // Toggle Bookmark
  const handleBookmark = async (jobId) => {
    if (!user) return;
    try {
      const { data } = await API.post(`/jobs/${jobId}/bookmark`);
      if (savedJobs.includes(jobId)) {
        setSavedJobs(savedJobs.filter((id) => id !== jobId));
      } else {
        setSavedJobs([...savedJobs, jobId]);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Apply to Job
  const handleApply = async (jobId) => {
    if (!user) return;
    setApplyingId(jobId);
    try {
      const { data } = await API.post(`/jobs/${jobId}/apply`);
      setAppliedJobs((prev) => ({
        ...prev,
        [jobId]: data.application,
      }));
      setMatchData(data.application);
      setShowMatchModal(true);
    } catch (error) {
      alert(error.response?.data?.message || 'Error submitting application. Make sure you have uploaded your resume in Profile settings.');
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8 relative">
      <div className="gradient-bg"></div>

      <div>
        <h1 className="text-4xl font-extrabold text-slate-100 flex items-center gap-2">
          <Layers className="h-9 w-9 text-indigo-400" />
          Job Opportunities
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Explore semantic matching roles based on your verified skills & resume profile
        </p>
      </div>

      {/* Filter / Search Form */}
      <form onSubmit={handleSearchSubmit} className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Keywords (Title, Company)"
              className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-xs"
            />
          </div>

          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g. Remote, City)"
              className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-xs"
            />
          </div>

          <div className="relative">
            <Briefcase className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-xs appearance-none"
            >
              <option value="">Job Type (All)</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <div className="relative">
            <TrendingUp className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Skills (e.g. React, Node)"
              className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-xs"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleClearFilters}
            className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition"
          >
            Clear Filters
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition"
          >
            Find Jobs
          </button>
        </div>
      </form>

      {/* Jobs Feed */}
      {loading ? (
        <div className="min-h-[30vh] flex flex-col items-center justify-center gap-2">
          <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
          <span className="text-xs text-slate-400">Searching active job postings...</span>
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-400 border border-slate-800">
          No open job listings match your active filters.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {jobs.map((job) => {
            const hasApplied = appliedJobs[job._id] !== undefined;
            const appliedDetails = appliedJobs[job._id];

            return (
              <div
                key={job._id}
                className="glass-card rounded-2xl p-6 border border-slate-800/80 flex flex-col justify-between gap-4 group"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-200 group-hover:text-indigo-400 transition">
                        {job.title}
                      </h3>
                      <p className="text-xs font-semibold text-slate-400">{job.company}</p>
                    </div>

                    {user?.role === 'candidate' && (
                      <button
                        onClick={() => handleBookmark(job._id)}
                        className="text-slate-500 hover:text-indigo-400 transition"
                      >
                        {savedJobs.includes(job._id) ? (
                          <BookmarkCheck className="h-5 w-5 text-indigo-400" />
                        ) : (
                          <Bookmark className="h-5 w-5" />
                        )}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5" />
                      {job.jobType}
                    </span>
                    <span className="font-bold text-indigo-300">{job.salary}</span>
                  </div>

                  <p className="text-xs text-slate-400 mt-4 line-clamp-3 leading-relaxed">
                    {job.description}
                  </p>

                  <div className="flex flex-wrap gap-1 mt-4">
                    {job.skills.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-slate-900 border border-slate-800/80 px-2 py-0.5 rounded text-slate-300 font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {user?.role === 'candidate' && (
                  <div className="border-t border-slate-800/50 pt-4 flex items-center justify-between">
                    {hasApplied ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs uppercase font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-lg">
                          Applied
                        </span>
                        {appliedDetails?.matchScore !== undefined && (
                          <span className="text-xs font-bold text-slate-300">
                            AI Match: {appliedDetails.matchScore}%
                          </span>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => handleApply(job._id)}
                        disabled={applyingId === job._id}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-850 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2"
                      >
                        {applyingId === job._id ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Analyzing match...
                          </>
                        ) : (
                          'Apply & Calculate AI Match'
                        )}
                      </button>
                    )}

                    {hasApplied && appliedDetails?.matchScore !== undefined && (
                      <button
                        onClick={() => {
                          setMatchData(appliedDetails);
                          setShowMatchModal(true);
                        }}
                        className="flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition"
                      >
                        <span>View Report</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* AI MATCH RESULT MODAL */}
      {showMatchModal && matchData && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-6 overflow-y-auto">
          <div className="glass-card w-full max-w-2xl rounded-3xl p-8 border border-slate-800 shadow-2xl relative">
            <h3 className="text-2xl font-black text-slate-100 mb-6 flex items-center gap-2">
              <CheckCircle2 className="h-6 w-6 text-indigo-400" />
              AI Application Match Analysis
            </h3>

            {/* Score Ring */}
            <div className="flex items-center justify-center gap-6 mb-6 pb-6 border-b border-slate-800">
              <div className="relative flex items-center justify-center">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle cx="48" cy="48" r="40" stroke="#1e293b" strokeWidth="6" fill="transparent" />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="#4f46e5"
                    strokeWidth="6"
                    fill="transparent"
                    strokeDasharray="251.2"
                    strokeDashoffset={251.2 - (251.2 * matchData.matchScore) / 100}
                    className="transition-all duration-1000"
                  />
                </svg>
                <span className="absolute text-xl font-black text-slate-100">
                  {matchData.matchScore}%
                </span>
              </div>
              <div>
                <h4 className="font-bold text-slate-200 text-sm">Semantic Match Grade</h4>
                <p className="text-xs text-slate-400 leading-relaxed mt-1">
                  How closely your parsed resume experience aligns with the job profile.
                </p>
              </div>
            </div>

            <div className="space-y-4 max-h-[30vh] overflow-y-auto pr-2">
              {/* Match Explanation */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  Match Explanation
                </span>
                <p className="text-xs text-slate-300 leading-relaxed mt-1 font-light">
                  {matchData.matchExplanation || matchData.explanation}
                </p>
              </div>

              {/* Strengths / Weaknesses */}
              <div className="grid sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wide">
                    Strengths
                  </span>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1 mt-1 font-light">
                    {matchData.strengths?.map((str, idx) => (
                      <li key={idx}>{str}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-pink-400 uppercase tracking-wide">
                    Potential Gaps
                  </span>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1 mt-1 font-light">
                    {matchData.weaknesses?.map((wk, idx) => (
                      <li key={idx}>{wk}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Roadmap teaser */}
              {matchData.skillGap?.missingSkills?.length > 0 && (
                <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl mt-4">
                  <span className="text-xs font-bold text-indigo-400 block mb-1">
                    Missing Skills Detected:
                  </span>
                  <p className="text-xs text-slate-400 leading-relaxed font-light">
                    We've identified {matchData.skillGap.missingSkills.join(', ')} missing from your skills profile.
                    A custom learning roadmap is available on your Candidate Dashboard.
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-6 mt-6 border-t border-slate-800">
              <button
                onClick={() => setShowMatchModal(false)}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg transition"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobSearch;
