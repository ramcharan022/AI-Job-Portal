import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../utils/api';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Briefcase,
  Users,
  CheckCircle,
  EyeOff,
  Mail,
  Phone,
  GraduationCap,
  Loader2,
  Trash2,
  ListOrdered,
  RefreshCw,
} from 'lucide-react';

const RecruiterDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Selection details
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [rankings, setRankings] = useState([]);
  const [loadingRankings, setLoadingRankings] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await API.get('/dashboards/recruiter');
      setData(res.data);
      if (res.data.jobs.length > 0) {
        setSelectedJobId(res.data.jobs[0]._id);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobRankings = async (jobId) => {
    if (!jobId) return;
    setLoadingRankings(true);
    try {
      const res = await API.get(`/dashboards/recruiter/job/${jobId}/rankings`);
      setRankings(res.data.rankings);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingRankings(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (selectedJobId) {
      fetchJobRankings(selectedJobId);
    } else {
      setRankings([]);
    }
  }, [selectedJobId]);

  const handleUpdateStatus = async (appId, newStatus) => {
    setUpdatingId(appId);
    try {
      await API.put(`/dashboards/application/${appId}/status`, { status: newStatus });
      
      // Update local state list
      setRankings((prev) =>
        prev.map((app) => (app._id === appId ? { ...app, status: newStatus } : app))
      );
      
      // Refresh analytics
      const res = await API.get('/dashboards/recruiter');
      setData((prev) => ({
        ...prev,
        stats: res.data.stats,
      }));
    } catch (error) {
      alert('Error updating status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job posting?')) return;
    try {
      await API.delete(`/jobs/${jobId}`);
      if (selectedJobId === jobId) {
        setSelectedJobId(null);
      }
      fetchDashboardData();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-2">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400">Loading recruiter workstation...</span>
      </div>
    );
  }

  const { stats, jobs, applicants } = data;

  // Chart preparation
  const pieData = [
    { name: 'Applied', value: stats.statusCounts.applied, color: '#6366f1' },
    { name: 'Reviewing', value: stats.statusCounts.reviewing, color: '#f59e0b' },
    { name: 'Shortlisted', value: stats.statusCounts.shortlisted, color: '#10b981' },
    { name: 'Rejected', value: stats.statusCounts.rejected, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  const barData = jobs.map((job) => {
    const applicantCount = applicants.filter((a) => a.jobId._id === job._id).length;
    return {
      title: job.title.substring(0, 15) + (job.title.length > 15 ? '...' : ''),
      applicants: applicantCount,
    };
  });

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8 relative">
      <div className="gradient-bg"></div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-100">Recruiter Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your job posts, view semantic rankings, and pre-screen applicants
          </p>
        </div>
        <Link
          to="/post-job"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg transition"
        >
          Create New Job Post
        </Link>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active Jobs', val: stats.totalJobs, color: 'text-indigo-400', icon: Briefcase },
          { label: 'Total Applications', val: stats.totalApplicants, color: 'text-purple-400', icon: Users },
          { label: 'Shortlisted Candidates', val: stats.statusCounts.shortlisted, color: 'text-emerald-400', icon: CheckCircle },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="glass-card rounded-2xl p-5 border border-slate-800/80 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  {card.label}
                </span>
                <span className={`text-3xl font-black block mt-2 ${card.color}`}>{card.val}</span>
              </div>
              <Icon className="h-8 w-8 text-slate-700 hidden sm:block" />
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Pie status chart */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Applicant Status Breakdown
          </h3>
          <div className="h-64 flex items-center justify-center">
            {pieData.length === 0 ? (
              <span className="text-xs text-slate-400">No application chart data available.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#f1f5f9',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex justify-center gap-4 text-xs font-semibold">
            {pieData.map((d, i) => (
              <span key={i} className="flex items-center gap-1.5" style={{ color: d.color }}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                {d.name} ({d.value})
              </span>
            ))}
          </div>
        </div>

        {/* Bar chart - applicants per job */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Applicants Per Position
          </h3>
          <div className="h-64 flex items-center justify-center">
            {jobs.length === 0 ? (
              <span className="text-xs text-slate-400">No active job listings.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="title" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="applicants" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left: Active Jobs list */}
        <div className="lg:col-span-1 glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-indigo-400" />
            Your Postings
          </h3>

          {jobs.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No jobs created yet.</p>
          ) : (
            <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
              {jobs.map((job) => (
                <div
                  key={job._id}
                  onClick={() => setSelectedJobId(job._id)}
                  className={`p-4 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                    selectedJobId === job._id
                      ? 'bg-indigo-950/20 border-indigo-500'
                      : 'bg-slate-950/30 border-slate-850 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">{job.title}</h4>
                    <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">
                      {job.jobType} &bull; {job.location}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteJob(job._id);
                    }}
                    className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Applicant rankings for the selected job */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
            <ListOrdered className="h-5 w-5 text-indigo-400" />
            AI Applicant Match Rankings
          </h3>

          {loadingRankings ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2">
              <Loader2 className="h-6 w-6 text-indigo-500 animate-spin" />
              <span className="text-xs text-slate-400">Ranking candidates by match score...</span>
            </div>
          ) : rankings.length === 0 ? (
            <p className="text-xs text-slate-400 py-12 text-center">
              No applicants for this position yet.
            </p>
          ) : (
            <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-1">
              {rankings.map((app) => {
                const candidate = app.candidateId;
                const isBlind = candidate?.profile?.blindRecruitmentEnabled;

                return (
                  <div
                    key={app._id}
                    className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h4 className="text-sm font-bold text-slate-200">{candidate?.name}</h4>
                        {isBlind && (
                          <span className="text-[8px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-black flex items-center gap-1 uppercase">
                            <EyeOff className="h-3 w-3" /> Blind Mode
                          </span>
                        )}
                      </div>

                      <p className="text-[10px] text-slate-400 flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5" /> {candidate?.email}
                        {!isBlind && candidate?.profile?.phone && (
                          <>
                            &bull; <Phone className="h-3.5 w-3.5 ml-1" /> {candidate?.profile?.phone}
                          </>
                        )}
                      </p>

                      {/* Display Education detail for recruiter verification */}
                      {candidate?.profile?.education?.length > 0 && (
                        <p className="text-[10px] text-slate-400 flex items-center gap-1.5">
                          <GraduationCap className="h-3.5 w-3.5" />
                          {candidate.profile.education[0].degree} in {candidate.profile.education[0].fieldOfStudy} ({candidate.profile.education[0].school})
                        </p>
                      )}

                      {/* Match explanation feedback */}
                      <p className="text-[11px] text-slate-400 leading-relaxed font-light mt-2 max-w-lg">
                        {app.matchExplanation}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {candidate?.profile?.skills?.map((sk, idx) => (
                          <span
                            key={idx}
                            className="text-[9px] bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-4">
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          AI Match
                        </span>
                        <span className="text-xl font-black text-indigo-400">{app.matchScore}%</span>
                      </div>

                      {/* Action status changes */}
                      <div className="relative">
                        <select
                          value={app.status}
                          disabled={updatingId === app._id}
                          onChange={(e) => handleUpdateStatus(app._id, e.target.value)}
                          className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-slate-900 border border-slate-800 text-indigo-300 hover:border-slate-700 appearance-none cursor-pointer focus:outline-none"
                        >
                          <option value="applied">Applied</option>
                          <option value="reviewing">Reviewing</option>
                          <option value="shortlisted">Shortlist</option>
                          <option value="rejected">Reject</option>
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default RecruiterDashboard;
