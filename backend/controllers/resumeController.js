import fs from 'fs';
import pdfParse from 'pdf-parse';
import User from '../models/User.js';
import { parseResumeText, calculateATSScore } from '../utils/geminiService.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

/**
 * @desc    Upload & parse candidate resume
 * @route   POST /api/resume/upload
 * @access  Private (Candidate)
 */
export const uploadResume = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a PDF file' });
  }

  const filePath = req.file.path;

  try {
    // 1. Read PDF & extract text
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    const extractedText = pdfData.text;

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({ message: 'Could not extract text from the PDF. Ensure it is not a scanned image.' });
    }

    // 2. Run Gemini Resume Parser
    const parsedData = await parseResumeText(extractedText);

    // 3. Run Gemini ATS Score and suggestions
    const atsResult = await calculateATSScore(extractedText, parsedData.skills || []);

    // 4. Handle Cloudinary Upload
    let finalResumeUrl = '';
    let finalPublicId = '';

    if (isCloudinaryConfigured) {
      try {
        const uploadResult = await cloudinary.uploader.upload(filePath, {
          resource_type: 'raw',
          folder: 'ai-job-portal/resumes',
        });
        finalResumeUrl = uploadResult.secure_url;
        finalPublicId = uploadResult.public_id;

        // Delete local temporary file
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error('Cloudinary Upload Failed, falling back to local storage path:', err);
        finalResumeUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      }
    } else {
      // Local storage url
      finalResumeUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    // 5. Update user database record
    const user = await User.findById(req.user._id);

    if (user && user.role === 'candidate') {
      user.profile = {
        bio: parsedData.bio || user.profile.bio || '',
        phone: parsedData.phone || user.profile.phone || '',
        location: parsedData.location || user.profile.location || '',
        skills: parsedData.skills || [],
        experience: parsedData.experience || [],
        education: parsedData.education || [],
        projects: parsedData.projects || [],
        resumeUrl: finalResumeUrl,
        resumePublicId: finalPublicId,
        atsScore: atsResult.atsScore || 0,
        missingKeywords: atsResult.missingKeywords || [],
        suggestions: atsResult.suggestions || [],
        blindRecruitmentEnabled: user.profile ? user.profile.blindRecruitmentEnabled : false,
      };

      await user.save();
      return res.status(200).json({
        message: 'Resume parsed and profile updated successfully!',
        profile: user.profile,
      });
    } else {
      return res.status(404).json({ message: 'Candidate user not found' });
    }
  } catch (error) {
    console.error('Resume Parsing Controller Error:', error);
    // Cleanup local file on failure if it still exists
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    res.status(500).json({ message: 'Error processing resume PDF' });
  }
};

/**
 * @desc    Get candidate resume analysis details (ATS details)
 * @route   GET /api/resume/analysis
 * @access  Private (Candidate)
 */
export const getResumeAnalysis = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'candidate') {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json({
      atsScore: user.profile.atsScore || 0,
      missingKeywords: user.profile.missingKeywords || [],
      suggestions: user.profile.suggestions || [],
      skills: user.profile.skills || [],
    });
  } catch (error) {
    console.error('Get Resume Analysis Error:', error);
    res.status(500).json({ message: 'Server error retrieving analysis' });
  }
};
