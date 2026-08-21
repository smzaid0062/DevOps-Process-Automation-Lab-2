import express from "express";
import Job from "../models/Job.js";
import { verifyToken, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// Get all jobs with filtering (search, location, jobType, minSalary)
router.get("/", async (req, res) => {
  try {
    const { search, location, jobType, minSalary } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (location) {
      filter.location = { $regex: location, $options: "i" };
    }

    if (jobType && jobType !== "All") {
      filter.jobType = jobType;
    }

    if (minSalary && !isNaN(Number(minSalary))) {
      filter.salaryMin = { $gte: Number(minSalary) };
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 }).populate("postedBy", "name email");
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching jobs", error: error.message });
  }
});

// Get single job details
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("postedBy", "name email");
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching job detail", error: error.message });
  }
});

// Create job listing (Admin/Recruiter only)
router.post("/", verifyToken, requireAdmin, async (req, res) => {
  try {
    const { title, company, location, salary, salaryMin, jobType, description, requirements } = req.body;

    if (!title || !company || !location || !salary || !description) {
      return res.status(400).json({ message: "Title, company, location, salary, and description are required." });
    }

    const newJob = new Job({
      title,
      company,
      location,
      salary,
      salaryMin: salaryMin || 0,
      jobType: jobType || "Full-time",
      description,
      requirements: requirements || "",
      postedBy: req.user.id,
    });

    await newJob.save();
    res.status(201).json(newJob);
  } catch (error) {
    res.status(500).json({ message: "Server error creating job listing", error: error.message });
  }
});

// Edit job listing (Admin/Recruiter only)
router.put("/:id", verifyToken, requireAdmin, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const { title, company, location, salary, salaryMin, jobType, description, requirements } = req.body;

    job.title = title || job.title;
    job.company = company || job.company;
    job.location = location || job.location;
    job.salary = salary || job.salary;
    job.salaryMin = salaryMin !== undefined ? salaryMin : job.salaryMin;
    job.jobType = jobType || job.jobType;
    job.description = description || job.description;
    job.requirements = requirements !== undefined ? requirements : job.requirements;

    await job.save();
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: "Server error updating job", error: error.message });
  }
});

// Delete job listing (Admin/Recruiter only)
router.delete("/:id", verifyToken, requireAdmin, async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json({ message: "Job listing deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "Server error deleting job", error: error.message });
  }
});

export default router;
