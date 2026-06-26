import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { Briefcase, MapPin, DollarSign, ListChecks, Plus, Loader2 } from 'lucide-react';

const PostJob = () => {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [skills, setSkills] = useState('');
  const [salary, setSalary] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');

    try {
      await API.post('/jobs', {
        title,
        company,
        description,
        requirements,
        skills,
        salary,
        location,
        jobType,
      });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Error posting job. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-8 relative">
      <div className="gradient-bg"></div>

      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-4xl font-extrabold text-slate-100 flex items-center gap-2">
          <Briefcase className="h-9 w-9 text-indigo-400" />
          Create Job Posting
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Post an open position to our portal to compute AI candidate rankings
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 text-xs bg-red-950/20 border border-red-900/40 text-red-400 rounded-lg">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-8 border border-slate-800 space-y-6">
        
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Job Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
              placeholder="Full Stack Engineer"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Company Name</label>
            <input
              type="text"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
              placeholder="Google DeepMind"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-input text-sm"
                placeholder="Remote / London"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Salary Bracket</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                required
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-input text-sm"
                placeholder="$120k - $150k"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Job Type</label>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm cursor-pointer"
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
              <option value="Internship">Internship</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">
            Required Skills (comma separated)
          </label>
          <div className="relative">
            <ListChecks className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              required
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-input text-sm"
              placeholder="React, Node.js, Express, MongoDB, Docker"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Job Description</label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="5"
            className="w-full px-4 py-2.5 rounded-xl glass-input text-sm leading-relaxed"
            placeholder="Outline core responsibilities, project scopes, and engineering goals..."
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Job Requirements</label>
          <textarea
            required
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            rows="4"
            className="w-full px-4 py-2.5 rounded-xl glass-input text-sm leading-relaxed"
            placeholder="Qualifications, years of experience, or preferred tool stack..."
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-850 text-white rounded-xl shadow-lg font-bold transition flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Saving Job Listing...</span>
            </>
          ) : (
            'Publish Posting'
          )}
        </button>
      </form>
    </div>
  );
};

export default PostJob;
