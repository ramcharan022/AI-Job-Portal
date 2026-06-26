import React, { useState, useEffect } from 'react';
import API from '../utils/api';
import {
  Users,
  Briefcase,
  Layers,
  Award,
  Loader2,
  ListRestart,
  Shield,
  Eye,
} from 'lucide-react';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await API.get('/dashboards/admin');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-2">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400">Loading admin terminal...</span>
      </div>
    );
  }

  const { metrics, latestJobs, users } = data;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8 relative">
      <div className="gradient-bg"></div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-100 flex items-center gap-2">
            <Shield className="h-9 w-9 text-indigo-400" />
            Admin Analytics Control
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Monitor platform metrics, recruiter/candidate distributions, and average match scores
          </p>
        </div>
        <button
          onClick={fetchAdminData}
          className="p-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-indigo-400 rounded-xl transition"
        >
          <ListRestart className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', val: metrics.totalUsers, color: 'text-indigo-400', sub: `${metrics.candidates} Candidates / ${metrics.recruiters} Recruiters` },
          { label: 'Published Jobs', val: metrics.totalJobs, color: 'text-purple-400', sub: 'Active posts' },
          { label: 'Total Applications', val: metrics.totalApplications, color: 'text-pink-400', sub: 'Submitted files' },
          { label: 'Avg Match Score', val: `${metrics.averageMatchScore}%`, color: 'text-emerald-400', sub: 'Semantic accuracy' },
        ].map((card, i) => (
          <div key={i} className="glass-card rounded-2xl p-5 border border-slate-800/80 space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {card.label}
            </span>
            <span className={`text-3xl font-black block ${card.color}`}>{card.val}</span>
            <span className="text-[10px] text-slate-500 block font-medium">{card.sub}</span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Side: Users list */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-400" />
            Registered Users
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 text-slate-400 uppercase font-black tracking-wider">
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {users.map((usr) => (
                  <tr key={usr._id} className="hover:bg-slate-900/10">
                    <td className="py-3 px-3 font-semibold text-slate-200">{usr.name}</td>
                    <td className="py-3 px-3 text-slate-400">{usr.email}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black ${
                        usr.role === 'admin'
                          ? 'bg-rose-500/10 text-rose-400'
                          : usr.role === 'recruiter'
                          ? 'bg-purple-500/10 text-purple-400'
                          : 'bg-indigo-500/10 text-indigo-400'
                      }`}>
                        {usr.role}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500">
                      {new Date(usr.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Jobs overview */}
        <div className="lg:col-span-1 glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-2 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-indigo-400" />
            Recent Postings
          </h3>

          <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
            {latestJobs.map((job) => (
              <div key={job._id} className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-850">
                <h4 className="text-xs font-bold text-slate-200">{job.title}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{job.company}</p>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-semibold uppercase">
                    {job.jobType}
                  </span>
                  <span className="text-[9px] text-indigo-400 font-bold">{job.salary}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
