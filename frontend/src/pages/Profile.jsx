import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import {
  Upload,
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Plus,
  Trash2,
  EyeOff,
  Eye,
} from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [profile, setProfile] = useState({
    bio: '',
    phone: '',
    location: '',
    skills: [],
    experience: [],
    education: [],
    projects: [],
    blindRecruitmentEnabled: false,
    atsScore: 0,
    missingKeywords: [],
    suggestions: [],
  });

  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (user?.profile) {
      setProfile({
        bio: user.profile.bio || '',
        phone: user.profile.phone || '',
        location: user.profile.location || '',
        skills: user.profile.skills || [],
        experience: user.profile.experience || [],
        education: user.profile.education || [],
        projects: user.profile.projects || [],
        blindRecruitmentEnabled: user.profile.blindRecruitmentEnabled || false,
        atsScore: user.profile.atsScore || 0,
        missingKeywords: user.profile.missingKeywords || [],
        suggestions: user.profile.suggestions || [],
      });
    }
  }, [user]);

  // Handle Resume Upload
  const handleUploadResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setMsg({ type: 'error', text: 'Please select a valid PDF file' });
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    setUploading(true);
    setMsg({ type: '', text: '' });

    try {
      const { data } = await API.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMsg({ type: 'success', text: 'Resume uploaded and parsed successfully!' });
      if (data.profile) {
        setProfile(data.profile);
      }
    } catch (err) {
      console.error(err);
      setMsg({
        type: 'error',
        text: err.response?.data?.message || 'Failed to upload and parse resume',
      });
    } finally {
      setUploading(false);
    }
  };

  // Submit Profile Changes
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: '', text: '' });

    const res = await updateProfile({
      name: user.name,
      email: user.email,
      profile,
    });

    setSaving(false);

    if (res.success) {
      setMsg({ type: 'success', text: 'Profile updated successfully!' });
    } else {
      setMsg({ type: 'error', text: res.message });
    }
  };

  // Skills input handler
  const handleAddSkill = (skill) => {
    if (skill && !profile.skills.includes(skill)) {
      setProfile((prev) => ({ ...prev, skills: [...prev.skills, skill] }));
    }
  };

  const handleRemoveSkill = (skill) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  // Generic items mutations helpers
  const handleAddExperience = () => {
    const newItem = { title: '', company: '', startDate: '', endDate: '', description: '' };
    setProfile((prev) => ({ ...prev, experience: [...prev.experience, newItem] }));
  };

  const handleRemoveExperience = (idx) => {
    setProfile((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== idx),
    }));
  };

  const handleExperienceChange = (idx, field, val) => {
    const updated = [...profile.experience];
    updated[idx][field] = val;
    setProfile((prev) => ({ ...prev, experience: updated }));
  };

  // Education mutator
  const handleAddEducation = () => {
    const newItem = { school: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '' };
    setProfile((prev) => ({ ...prev, education: [...prev.education, newItem] }));
  };

  const handleRemoveEducation = (idx) => {
    setProfile((prev) => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== idx),
    }));
  };

  const handleEducationChange = (idx, field, val) => {
    const updated = [...profile.education];
    updated[idx][field] = val;
    setProfile((prev) => ({ ...prev, education: updated }));
  };

  // Projects mutator
  const handleAddProject = () => {
    const newItem = { title: '', description: '', technologies: [] };
    setProfile((prev) => ({ ...prev, projects: [...prev.projects, newItem] }));
  };

  const handleRemoveProject = (idx) => {
    setProfile((prev) => ({
      ...prev,
      projects: prev.projects.filter((_, i) => i !== idx),
    }));
  };

  const handleProjectChange = (idx, field, val) => {
    const updated = [...profile.projects];
    updated[idx][field] = val;
    setProfile((prev) => ({ ...prev, projects: updated }));
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-12 relative">
      <div className="gradient-bg"></div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-100">Profile & Resume Setup</h1>
          <p className="text-slate-400 text-sm mt-1">
            Build your professional identity or upload your resume for automatic parsing
          </p>
        </div>

        {/* Blind Recruitment Toggler */}
        <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-2.5">
          <div className="p-1.5 bg-slate-800 rounded-lg text-indigo-400">
            {profile.blindRecruitmentEnabled ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-200">Blind Recruitment</span>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded font-bold uppercase">
                Active
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Masks name, college name, and contact details</p>
          </div>
          <button
            type="button"
            onClick={() =>
              setProfile((p) => ({ ...p, blindRecruitmentEnabled: !p.blindRecruitmentEnabled }))
            }
            className={`w-11 h-6 rounded-full transition relative ml-2 ${
              profile.blindRecruitmentEnabled ? 'bg-indigo-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                profile.blindRecruitmentEnabled ? 'translate-x-5' : ''
              }`}
            ></span>
          </button>
        </div>
      </div>

      {msg.text && (
        <div
          className={`p-4 rounded-xl text-sm border ${
            msg.type === 'success'
              ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400'
              : 'bg-red-950/20 border-red-900/40 text-red-400'
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Side: Upload Resume & ATS score info */}
        <div className="space-y-6 lg:col-span-1">
          {/* Drag & Drop uploader */}
          <div className="glass-card rounded-2xl p-6 text-center border border-slate-800">
            <Upload className="h-10 w-10 text-indigo-400 mx-auto mb-4" />
            <h3 className="font-bold text-slate-200">Upload PDF Resume</h3>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Upload your resume to automatically parse skills and experience.
            </p>
            <label className="inline-flex items-center justify-center cursor-pointer px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition">
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Parsing Resume...
                </>
              ) : (
                'Select PDF'
              )}
              <input type="file" accept=".pdf" onChange={handleUploadResume} className="hidden" />
            </label>
          </div>

          {/* ATS Analysis Gauge */}
          {profile.atsScore > 0 && (
            <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
              <h3 className="font-bold text-slate-200 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-indigo-400" />
                ATS Analysis Score
              </h3>

              <div className="flex items-center justify-center py-4">
                <div className="relative flex items-center justify-center">
                  {/* Gauge circle */}
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="54" stroke="#1e293b" strokeWidth="8" fill="transparent" />
                    <circle
                      cx="64"
                      cy="64"
                      r="54"
                      stroke="#4f46e5"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray="339.3"
                      strokeDashoffset={339.3 - (339.3 * profile.atsScore) / 100}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <span className="absolute text-2xl font-black text-slate-100">{profile.atsScore}%</span>
                </div>
              </div>

              {/* Suggestions */}
              {profile.suggestions.length > 0 && (
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                    Suggested Improvements
                  </span>
                  <ul className="space-y-2 text-xs">
                    {profile.suggestions.map((sug, i) => (
                      <li key={i} className="flex gap-2 text-slate-300 leading-relaxed">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Missing keywords */}
              {profile.missingKeywords.length > 0 && (
                <div className="space-y-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                    Missing Keywords
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.missingKeywords.map((kw, i) => (
                      <span key={i} className="text-[10px] bg-red-950/20 border border-red-900/30 text-red-400 px-2.5 py-0.5 rounded-full font-medium">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Detailed Profile Fields Form */}
        <form onSubmit={handleSaveProfile} className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
            <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-400" />
              General Information
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={profile.phone}
                    onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-sm"
                    placeholder="+1 555-0199"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={profile.location}
                    onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
                    className="w-full pl-9 pr-4 py-2 rounded-xl glass-input text-sm"
                    placeholder="San Francisco, CA"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 font-medium">Professional Summary / Bio</label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                rows="4"
                className="w-full px-4 py-2.5 rounded-xl glass-input text-sm leading-relaxed"
                placeholder="Passionate engineer with experience building..."
              />
            </div>
          </div>

          {/* Skills Management */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
            <h3 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-indigo-400" />
              Core Skills
            </h3>
            
            <div className="flex flex-wrap gap-2 py-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  onClick={() => handleRemoveSkill(skill)}
                  className="text-xs font-semibold bg-indigo-950/20 border border-indigo-900/40 text-indigo-300 px-3 py-1 rounded-full cursor-pointer hover:bg-red-950/20 hover:border-red-900/30 hover:text-red-400 transition"
                >
                  {skill} &times;
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                id="skillInput"
                placeholder="Add a skill (e.g. Docker)"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="px-4 py-2 rounded-xl glass-input text-xs flex-1"
              />
              <button
                type="button"
                onClick={() => {
                  const input = document.getElementById('skillInput');
                  handleAddSkill(input.value);
                  input.value = '';
                }}
                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Work Experience Section */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-indigo-400" />
                Work Experience
              </h3>
              <button
                type="button"
                onClick={handleAddExperience}
                className="flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition"
              >
                <Plus className="h-4 w-4" /> Add Job
              </button>
            </div>

            {profile.experience.map((exp, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 relative space-y-4">
                <button
                  type="button"
                  onClick={() => handleRemoveExperience(idx)}
                  className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Job Title</label>
                    <input
                      type="text"
                      required
                      value={exp.title}
                      onChange={(e) => handleExperienceChange(idx, 'title', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                      placeholder="Software Engineer"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Company</label>
                    <input
                      type="text"
                      required
                      value={exp.company}
                      onChange={(e) => handleExperienceChange(idx, 'company', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                      placeholder="Tech Solutions"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Start Date</label>
                    <input
                      type="text"
                      value={exp.startDate || ''}
                      onChange={(e) => handleExperienceChange(idx, 'startDate', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                      placeholder="June 2022"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">End Date</label>
                    <input
                      type="text"
                      value={exp.endDate || ''}
                      onChange={(e) => handleExperienceChange(idx, 'endDate', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                      placeholder="Present"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-500">Responsibilities</label>
                  <textarea
                    value={exp.description || ''}
                    onChange={(e) => handleExperienceChange(idx, 'description', e.target.value)}
                    rows="3"
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs leading-relaxed"
                    placeholder="Describe achievements, products, or core technologies used..."
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Education Details Section */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-indigo-400" />
                Education Details
              </h3>
              <button
                type="button"
                onClick={handleAddEducation}
                className="flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition"
              >
                <Plus className="h-4 w-4" /> Add Degree
              </button>
            </div>

            {profile.education.map((edu, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 relative space-y-4">
                <button
                  type="button"
                  onClick={() => handleRemoveEducation(idx)}
                  className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">School / College</label>
                    <input
                      type="text"
                      required
                      value={edu.school}
                      onChange={(e) => handleEducationChange(idx, 'school', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                      placeholder="State University"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Degree</label>
                    <input
                      type="text"
                      required
                      value={edu.degree}
                      onChange={(e) => handleEducationChange(idx, 'degree', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                      placeholder="Bachelor of Science"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Field of Study</label>
                    <input
                      type="text"
                      value={edu.fieldOfStudy || ''}
                      onChange={(e) => handleEducationChange(idx, 'fieldOfStudy', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                      placeholder="Computer Science"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">Start Year</label>
                      <input
                        type="text"
                        value={edu.startDate || ''}
                        onChange={(e) => handleEducationChange(idx, 'startDate', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                        placeholder="2018"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-slate-500">End Year</label>
                      <input
                        type="text"
                        value={edu.endDate || ''}
                        onChange={(e) => handleEducationChange(idx, 'endDate', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                        placeholder="2022"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Projects Details Section */}
          <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                <FolderKanban className="h-5 w-5 text-indigo-400" />
                Projects Details
              </h3>
              <button
                type="button"
                onClick={handleAddProject}
                className="flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 transition"
              >
                <Plus className="h-4 w-4" /> Add Project
              </button>
            </div>

            {profile.projects.map((proj, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 relative space-y-4">
                <button
                  type="button"
                  onClick={() => handleRemoveProject(idx)}
                  className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Project Title</label>
                    <input
                      type="text"
                      required
                      value={proj.title}
                      onChange={(e) => handleProjectChange(idx, 'title', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                      placeholder="E-commerce Engine"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">Project Link</label>
                    <input
                      type="text"
                      value={proj.link || ''}
                      onChange={(e) => handleProjectChange(idx, 'link', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg glass-input text-xs"
                      placeholder="https://github.com/..."
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-slate-500">Project Description</label>
                  <textarea
                    value={proj.description || ''}
                    onChange={(e) => handleProjectChange(idx, 'description', e.target.value)}
                    rows="3"
                    className="w-full px-3 py-2 rounded-lg glass-input text-xs leading-relaxed"
                    placeholder="Explain what problem it solved and how you built it..."
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-850 text-white rounded-xl shadow-lg shadow-indigo-600/20 font-bold transition flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Saving profile data...</span>
              </>
            ) : (
              'Save Profile'
            )}
          </button>
        </form>

      </div>
    </div>
  );
};

export default Profile;
