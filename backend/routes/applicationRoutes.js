import express from "express";
import Application from "../models/Application.js";
import ResumeProfile from "../models/ResumeProfile.js";
import { verifyToken, requireApplicant, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Apply for a job (Applicant)
router.post("/apply", verifyToken, requireApplicant, async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    if (!jobId) {
      return res.status(400).json({ message: "Job ID is required" });
    }

    const existingApplication = await Application.findOne({
      userId: req.user.id,
      jobId,
    });

    if (existingApplication) {
      return res.status(400).json({ message: "You have already applied for this job" });
    }

    // Fetch user's stored resume profile snapshot
    const resume = await ResumeProfile.findOne({ userId: req.user.id });

    const application = new Application({
      userId: req.user.id,
      jobId,
      coverLetter: coverLetter || "",
      resumeSnapshot: {
        phone: resume?.phone || "",
        address: resume?.address || "",
        education: resume?.education || "",
        skills: resume?.skills || "",
        projects: resume?.projects || "",
        experience: resume?.experience || "",
      },
    });

    await application.save();
    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: "Server error submitting application", error: error.message });
  }
});

// Get applicant's applications (Applicant)
router.get("/my-applications", verifyToken, requireApplicant, async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user.id })
      .populate("jobId")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching applications", error: error.message });
  }
});

// Get all applications for recruiter dashboard (Admin)
router.get("/admin/all", verifyToken, requireAdmin, async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("jobId")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching admin applications", error: error.message });
  }
});

// Update application status (Admin: Pending, Accepted, Rejected)
router.put("/:id/status", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Pending", "Accepted", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status option" });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.status = status;
    await application.save();

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: "Server error updating status", error: error.message });
  }
});

export default router;
