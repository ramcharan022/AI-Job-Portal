import Job from '../models/Job.js';
import User from '../models/User.js';
import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import { matchJob, analyzeSkillGap } from '../utils/geminiService.js';
import { sendApplicationUpdate } from '../utils/emailService.js';

/**
 * @desc    Create a job listing
 * @route   POST /api/jobs
 * @access  Private (Recruiter/Admin)
 */
export const createJob = async (req, res) => {
  const { title, company, description, requirements, skills, salary, location, jobType } = req.body;

  try {
    const job = await Job.create({
      title,
      company,
      description,
      requirements,
      skills: Array.isArray(skills) ? skills : skills.split(',').map((s) => s.trim()),
      salary,
      location,
      jobType,
      recruiterId: req.user._id,
    });

    res.status(201).json(job);
  } catch (error) {
    console.error('Create Job Error:', error);
    res.status(500).json({ message: 'Server error creating job' });
  }
};

/**
 * @desc    Update a job listing
 * @route   PUT /api/jobs/:id
 * @access  Private (Recruiter/Admin)
 */
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check ownership
    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    const { title, company, description, requirements, skills, salary, location, jobType, status } = req.body;

    job.title = title || job.title;
    job.company = company || job.company;
    job.description = description || job.description;
    job.requirements = requirements || job.requirements;
    job.salary = salary || job.salary;
    job.location = location || job.location;
    job.jobType = jobType || job.jobType;
    job.status = status || job.status;

    if (skills) {
      job.skills = Array.isArray(skills) ? skills : skills.split(',').map((s) => s.trim());
    }

    const updatedJob = await job.save();
    res.json(updatedJob);
  } catch (error) {
    console.error('Update Job Error:', error);
    res.status(500).json({ message: 'Server error updating job' });
  }
};

/**
 * @desc    Delete a job listing
 * @route   DELETE /api/jobs/:id
 * @access  Private (Recruiter/Admin)
 */
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check ownership
    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await job.deleteOne();
    res.json({ message: 'Job posting deleted successfully' });
  } catch (error) {
    console.error('Delete Job Error:', error);
    res.status(500).json({ message: 'Server error deleting job' });
  }
};

/**
 * @desc    Get / Search job listings
 * @route   GET /api/jobs
 * @access  Public
 */
export const getJobs = async (req, res) => {
  const { keyword, location, type, skills } = req.query;

  try {
    let query = { status: 'open' };

    // Search query construction
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { company: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (type) {
      query.jobType = type;
    }

    if (skills) {
      const skillsArray = skills.split(',').map((s) => s.trim());
      query.skills = { $in: skillsArray.map((skill) => new RegExp(skill, 'i')) };
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    console.error('Get Jobs Error:', error);
    res.status(500).json({ message: 'Server error fetching jobs' });
  }
};

/**
 * @desc    Get job listing details
 * @route   GET /api/jobs/:id
 * @access  Public
 */
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('recruiterId', 'name email');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    console.error('Get Job by ID Error:', error);
    res.status(500).json({ message: 'Server error fetching job details' });
  }
};

/**
 * @desc    Apply to a job
 * @route   POST /api/jobs/:id/apply
 * @access  Private (Candidate)
 */
export const applyJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'open') {
      return res.status(400).json({ message: 'This job posting has been closed' });
    }

    // Ensure candidate has resume
    const candidate = await User.findById(req.user._id);
    if (!candidate || !candidate.profile || !candidate.profile.resumeUrl) {
      return res.status(400).json({ message: 'Please upload your resume in profile settings before applying' });
    }

    // Check if already applied
    const alreadyApplied = await Application.findOne({
      candidateId: req.user._id,
      jobId: job._id,
    });

    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    // Prepare candidate profile text for Gemini Matcher
    const profileText = `
      Professional Summary: ${candidate.profile.bio || ''}
      Skills: ${candidate.profile.skills.join(', ')}
      Experience: ${JSON.stringify(
        candidate.profile.experience.map((e) => ({
          title: e.title,
          company: e.company,
          description: e.description,
        }))
      )}
      Projects: ${JSON.stringify(
        candidate.profile.projects.map((p) => ({
          title: p.title,
          description: p.description,
        }))
      )}
    `;

    // 1. Run Gemini semantic matching
    const matchAnalysis = await matchJob(profileText, `${job.title} at ${job.company}\nDescription:\n${job.description}\nRequirements:\n${job.requirements}`);

    // 2. Run Gemini skill gap analysis
    const skillGapAnalysis = await analyzeSkillGap(candidate.profile.skills || [], job.skills || []);

    // Create Application
    const application = await Application.create({
      candidateId: candidate._id,
      jobId: job._id,
      resumeUrl: candidate.profile.resumeUrl,
      matchScore: matchAnalysis.matchScore || 0,
      matchExplanation: matchAnalysis.matchExplanation || '',
      strengths: matchAnalysis.strengths || [],
      weaknesses: matchAnalysis.weaknesses || [],
      skillGap: {
        missingSkills: skillGapAnalysis.missingSkills || [],
        roadmap: skillGapAnalysis.roadmap || [],
        recommendedCourses: skillGapAnalysis.recommendedCourses || [],
      },
    });

    // Create Notification for candidate
    await Notification.create({
      userId: candidate._id,
      message: `Your application for "${job.title}" at "${job.company}" was submitted. AI Match Score: ${application.matchScore}%`,
      type: 'application',
    });

    // Create Notification for recruiter
    await Notification.create({
      userId: job.recruiterId,
      message: `New applicant for "${job.title}" with Match Score: ${application.matchScore}%`,
      type: 'application',
    });

    // Send confirmation email
    await sendApplicationUpdate(candidate.email, candidate.name, job.title, 'applied');

    res.status(201).json({
      message: 'Application submitted successfully!',
      application,
    });
  } catch (error) {
    console.error('Job Apply Error:', error);
    res.status(500).json({ message: 'Server error submitting application' });
  }
};

/**
 * @desc    Bookmark / Save a job
 * @route   POST /api/jobs/:id/bookmark
 * @access  Private (Candidate)
 */
export const bookmarkJob = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user.savedJobs.includes(req.params.id)) {
      // Remove bookmark
      user.savedJobs = user.savedJobs.filter((jId) => jId.toString() !== req.params.id);
      await user.save();
      return res.json({ message: 'Job bookmark removed', savedJobs: user.savedJobs });
    } else {
      // Add bookmark
      user.savedJobs.push(req.params.id);
      await user.save();
      return res.json({ message: 'Job bookmarked successfully', savedJobs: user.savedJobs });
    }
  } catch (error) {
    console.error('Bookmark Job Error:', error);
    res.status(500).json({ message: 'Server error bookmarking job' });
  }
};
