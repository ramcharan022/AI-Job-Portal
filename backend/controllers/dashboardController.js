import Application from '../models/Application.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import Interview from '../models/Interview.js';
import Notification from '../models/Notification.js';

// Helper to mask candidate details for Blind Recruitment
const applyBlindMasking = (application) => {
  const appObj = application.toObject();
  const candidate = appObj.candidateId;

  if (candidate && candidate.profile && candidate.profile.blindRecruitmentEnabled) {
    const shortId = candidate._id.toString().substring(18);
    // Mask name, email, contact
    candidate.name = `Candidate #${shortId}`;
    candidate.email = 'hidden@blindrecruit.local';
    
    if (candidate.profile.phone) candidate.profile.phone = '***-***-****';
    if (candidate.profile.location) candidate.profile.location = 'Restricted';
    
    // Mask college details
    if (candidate.profile.education && candidate.profile.education.length > 0) {
      candidate.profile.education = candidate.profile.education.map((edu) => ({
        ...edu,
        school: 'Accredited Institution',
      }));
    }
  }
  return appObj;
};

/**
 * @desc    Get Candidate Dashboard stats
 * @route   GET /api/dashboards/candidate
 * @access  Private (Candidate)
 */
export const getCandidateDashboard = async (req, res) => {
  try {
    const applications = await Application.find({ candidateId: req.user._id })
      .populate('jobId', 'title company location salary jobType')
      .sort({ createdAt: -1 });

    const interviews = await Interview.find({ candidateId: req.user._id })
      .sort({ createdAt: -1 });

    const savedJobs = await User.findById(req.user._id)
      .populate('savedJobs', 'title company location salary jobType')
      .select('savedJobs');

    // Stats calculations
    const stats = {
      totalApplications: applications.length,
      shortlisted: applications.filter((a) => a.status === 'shortlisted').length,
      reviewing: applications.filter((a) => a.status === 'reviewing').length,
      rejected: applications.filter((a) => a.status === 'rejected').length,
    };

    res.json({
      stats,
      applications,
      interviews,
      savedJobs: savedJobs ? savedJobs.savedJobs : [],
      atsScore: req.user.profile?.atsScore || 0,
    });
  } catch (error) {
    console.error('Candidate Dashboard Error:', error);
    res.status(500).json({ message: 'Server error loading candidate dashboard' });
  }
};

/**
 * @desc    Get Recruiter Dashboard statistics
 * @route   GET /api/dashboards/recruiter
 * @access  Private (Recruiter)
 */
export const getRecruiterDashboard = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user._id });
    const jobIds = jobs.map((j) => j._id);

    const applications = await Application.find({ jobId: { $in: jobIds } })
      .populate('candidateId', 'name email profile')
      .populate('jobId', 'title company');

    // Group candidates stats by status
    const statusCounts = {
      applied: 0,
      reviewing: 0,
      shortlisted: 0,
      rejected: 0,
    };

    applications.forEach((app) => {
      if (statusCounts[app.status] !== undefined) {
        statusCounts[app.status]++;
      }
    });

    // Mask for blind recruitment
    const processedApplications = applications.map((app) => applyBlindMasking(app));

    res.json({
      stats: {
        totalJobs: jobs.length,
        totalApplicants: applications.length,
        statusCounts,
      },
      jobs,
      applicants: processedApplications,
    });
  } catch (error) {
    console.error('Recruiter Dashboard Error:', error);
    res.status(500).json({ message: 'Server error loading recruiter dashboard' });
  }
};

/**
 * @desc    Get applicant rankings for a specific job post
 * @route   GET /api/dashboards/recruiter/job/:jobId/rankings
 * @access  Private (Recruiter)
 */
export const getJobApplicantRankings = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job posting not found' });
    }

    if (job.recruiterId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view applicant list' });
    }

    const applications = await Application.find({ jobId: job._id })
      .populate('candidateId', 'name email profile')
      .sort({ matchScore: -1 }); // Rank by match score descending

    // Apply blind masking where appropriate
    const processedApplications = applications.map((app) => applyBlindMasking(app));

    res.json({
      job,
      rankings: processedApplications,
    });
  } catch (error) {
    console.error('Job Rankings Error:', error);
    res.status(500).json({ message: 'Server error retrieving applicant rankings' });
  }
};

/**
 * @desc    Update application status and send triggers
 * @route   PUT /api/dashboards/application/:id/status
 * @access  Private (Recruiter)
 */
export const updateApplicationStatus = async (req, res) => {
  const { status, feedback } = req.body; // status: reviewing, shortlisted, rejected

  try {
    const application = await Application.findById(req.params.id)
      .populate('candidateId', 'name email')
      .populate('jobId', 'title recruiterId');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Verify ownership
    if (
      application.jobId.recruiterId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not authorized to update application status' });
    }

    application.status = status;
    if (feedback) {
      application.feedback = feedback;
    }

    await application.save();

    // Create Notification for candidate
    await Notification.create({
      userId: application.candidateId._id,
      message: `Your application status for "${application.jobId.title}" was updated to "${status}".`,
      type: 'application',
    });

    // Send corresponding updates emails
    /*await sendApplicationUpdate(
      application.candidateId.email,
      application.candidateId.name,
      application.jobId.title,
      status
    );*/

    res.json({ message: 'Application updated successfully', application });
  } catch (error) {
    console.error('Update Application Status Error:', error);
    res.status(500).json({ message: 'Server error updating applicant status' });
  }
};

/**
 * @desc    Get Admin Panel Statistics
 * @route   GET /api/dashboards/admin
 * @access  Private (Admin)
 */
export const getAdminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const candidates = await User.countDocuments({ role: 'candidate' });
    const recruiters = await User.countDocuments({ role: 'recruiter' });
    const admins = await User.countDocuments({ role: 'admin' });

    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Average match score
    const avgScoreResult = await Application.aggregate([
      { $group: { _id: null, avgScore: { $avg: '$matchScore' } } },
    ]);
    const averageMatchScore = avgScoreResult.length > 0 ? Math.round(avgScoreResult[0].avgScore) : 0;

    // Fetch lists for overview
    const latestJobs = await Job.find().sort({ createdAt: -1 }).limit(5);
    const usersList = await User.find().select('-password').sort({ createdAt: -1 }).limit(10);

    res.json({
      metrics: {
        totalUsers,
        candidates,
        recruiters,
        admins,
        totalJobs,
        totalApplications,
        averageMatchScore,
      },
      latestJobs,
      users: usersList,
    });
  } catch (error) {
    console.error('Admin Dashboard Error:', error);
    res.status(500).json({ message: 'Server error loading admin panel' });
  }
};
