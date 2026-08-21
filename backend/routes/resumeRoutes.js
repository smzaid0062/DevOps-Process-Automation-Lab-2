import express from "express";
import ResumeProfile from "../models/ResumeProfile.js";
import User from "../models/User.js";
import { verifyToken, requireApplicant } from "../middleware/auth.js";

const router = express.Router();

// Get applicant resume profile (with fallback user details)
router.get("/", verifyToken, requireApplicant, async (req, res) => {
  try {
    let resume = await ResumeProfile.findOne({ userId: req.user.id });
    const user = await User.findById(req.user.id).select("name email");

    if (!resume) {
      resume = await ResumeProfile.create({
        userId: req.user.id,
        phone: "",
        address: "",
        education: "",
        skills: "",
        projects: "",
        experience: "",
      });
    }

    res.json({
      ...resume.toObject(),
      name: user?.name || req.user.name,
      email: user?.email || req.user.email,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error fetching resume profile", error: error.message });
  }
});

// Create / Update applicant resume profile
router.post("/", verifyToken, requireApplicant, async (req, res) => {
  try {
    const { phone, address, education, skills, projects, experience } = req.body;

    let resume = await ResumeProfile.findOne({ userId: req.user.id });

    if (resume) {
      resume.phone = phone !== undefined ? phone : resume.phone;
      resume.address = address !== undefined ? address : resume.address;
      resume.education = education !== undefined ? education : resume.education;
      resume.skills = skills !== undefined ? skills : resume.skills;
      resume.projects = projects !== undefined ? projects : resume.projects;
      resume.experience = experience !== undefined ? experience : resume.experience;
      await resume.save();
    } else {
      resume = await ResumeProfile.create({
        userId: req.user.id,
        phone: phone || "",
        address: address || "",
        education: education || "",
        skills: skills || "",
        projects: projects || "",
        experience: experience || "",
      });
    }

    const user = await User.findById(req.user.id).select("name email");

    res.json({
      ...resume.toObject(),
      name: user?.name || req.user.name,
      email: user?.email || req.user.email,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error saving resume profile", error: error.message });
  }
});

export default router;
