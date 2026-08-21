import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";

import User from "./models/User.js";
import Job from "./models/Job.js";
import ResumeProfile from "./models/ResumeProfile.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const JWT_SECRET = process.env.JWT_SECRET || "supersecret_jobportal_jwt_token_key_2026";

app.use(cors());
app.use(express.json());

// In-Memory Data Store (Used when MongoDB service is not running locally)
const memoryStore = {
  users: [],
  jobs: [],
  resumes: {},
  applications: [],
};

let isMongoConnected = false;

// Seed initial memory store
const initMemoryStore = async () => {
  const hashedPassword = await bcrypt.hash("password123", 10);
  const adminId = "admin_user_id_101";
  const applicantId = "applicant_user_id_102";

  memoryStore.users = [
    { id: adminId, _id: adminId, name: "TechHire Recruiter", email: "admin@techhire.com", password: hashedPassword, role: "admin" },
    { id: applicantId, _id: applicantId, name: "Jane Developer", email: "jane@developer.com", password: hashedPassword, role: "applicant" },
  ];

  memoryStore.resumes[applicantId] = {
    userId: applicantId,
    name: "Jane Developer",
    email: "jane@developer.com",
    phone: "+1 (555) 234-5678",
    address: "742 Evergreen Terrace, San Francisco, CA",
    education: "B.S. in Computer Science - Stanford University (2020 - 2024)",
    skills: "React.js, Node.js, Express, MongoDB, JavaScript (ES6+), TypeScript, HTML5/CSS3, Tailwind CSS, Git, Docker",
    projects: "1. DevConnect Portal - Full stack developer social network built with MERN stack.\n2. CloudSync Dashboard - Real-time metrics visualization platform with WebSockets and Tailwind CSS.",
    experience: "Full-Stack Developer Intern @ TechCorp Inc. (2023 - 2024)\n- Designed and built RESTful APIs in Express and Node.js.\n- Engineered dynamic UI components in React with state management.\n- Optimized MongoDB queries resulting in 35% faster dashboard page loads.",
  };

  memoryStore.jobs = [
    {
      _id: "job_1",
      id: "job_1",
      title: "Senior Full-Stack MERN Developer",
      company: "InnovateTech Solutions",
      location: "San Francisco, CA (Remote)",
      salary: "$120,000 - $150,000 / year",
      salaryMin: 120000,
      jobType: "Full-time",
      description: "We are seeking an experienced Full-Stack MERN Developer to lead the engineering of scalable web applications.",
      requirements: "5+ years experience with React, Node.js, MongoDB, Express, Docker, and CI/CD pipelines.",
      postedBy: { _id: adminId, name: "TechHire Recruiter", email: "admin@techhire.com" },
      createdAt: new Date(),
    },
    {
      _id: "job_2",
      id: "job_2",
      title: "Frontend React Engineer",
      company: "NextGen Software",
      location: "New York, NY (Hybrid)",
      salary: "$95,000 - $125,000 / year",
      salaryMin: 95000,
      jobType: "Full-time",
      description: "Join our dynamic frontend team building sleek, interactive dashboards using React 18, Tailwind CSS, and state management libraries.",
      requirements: "3+ years React.js expertise, mastery of CSS3/Tailwind, and experience with responsive modern UI design.",
      postedBy: { _id: adminId, name: "TechHire Recruiter", email: "admin@techhire.com" },
      createdAt: new Date(),
    },
    {
      _id: "job_3",
      id: "job_3",
      title: "Backend Node.js API Specialist",
      company: "CloudScale Systems",
      location: "Austin, TX (Remote)",
      salary: "$110,000 - $140,000 / year",
      salaryMin: 110000,
      jobType: "Remote",
      description: "Responsible for constructing high-throughput microservices, JWT authentication, MongoDB schemas, and API security protocols.",
      requirements: "Node.js, Express, MongoDB, Mongoose, JWT, Redis caching, and unit testing with Jest.",
      postedBy: { _id: adminId, name: "TechHire Recruiter", email: "admin@techhire.com" },
      createdAt: new Date(),
    },
  ];
};

initMemoryStore();

// Middleware to use In-Memory fallback if MongoDB is not connected
app.use((req, res, next) => {
  if (isMongoConnected) return next();

  // Offline Mode Routing
  const authHeader = req.headers.authorization;
  const getTokenUser = () => {
    if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
    try {
      return jwt.verify(authHeader.split(" ")[1], JWT_SECRET);
    } catch (e) {
      return null;
    }
  };

  // Auth Routes Override for Offline mode
  if (req.path === "/api/auth/login" && req.method === "POST") {
    const { email, password } = req.body;
    const user = memoryStore.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  }

  if (req.path === "/api/auth/register" && req.method === "POST") {
    const { name, email, password, role } = req.body;
    if (memoryStore.users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(400).json({ message: "User with this email already exists" });
    }
    const newId = "user_" + Date.now();
    const newUser = { id: newId, _id: newId, name, email: email.toLowerCase(), password: bcrypt.hashSync(password, 10), role: role === "admin" ? "admin" : "applicant" };
    memoryStore.users.push(newUser);
    if (newUser.role === "applicant") {
      memoryStore.resumes[newId] = { userId: newId, name, email, phone: "", address: "", education: "", skills: "", projects: "", experience: "" };
    }
    const token = jwt.sign({ id: newId, email, role: newUser.role, name }, JWT_SECRET, { expiresIn: "7d" });
    return res.status(201).json({ token, user: { id: newId, name, email, role: newUser.role } });
  }

  if (req.path === "/api/auth/me" && req.method === "GET") {
    const user = getTokenUser();
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const fullUser = memoryStore.users.find((u) => u.id === user.id);
    return res.json(fullUser || user);
  }

  // Jobs Routes Override for Offline mode
  if (req.path === "/api/jobs" && req.method === "GET") {
    const { search, location, jobType, minSalary } = req.query;
    let filtered = [...memoryStore.jobs];
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter((j) => j.title.toLowerCase().includes(s) || j.company.toLowerCase().includes(s) || j.description.toLowerCase().includes(s));
    }
    if (location) {
      filtered = filtered.filter((j) => j.location.toLowerCase().includes(location.toLowerCase()));
    }
    if (jobType && jobType !== "All") {
      filtered = filtered.filter((j) => j.jobType === jobType);
    }
    if (minSalary && !isNaN(Number(minSalary))) {
      filtered = filtered.filter((j) => j.salaryMin >= Number(minSalary));
    }
    return res.json(filtered);
  }

  if (req.path.startsWith("/api/jobs") && req.method === "POST") {
    const user = getTokenUser();
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin role required" });
    const newJob = {
      _id: "job_" + Date.now(),
      id: "job_" + Date.now(),
      ...req.body,
      postedBy: { _id: user.id, name: user.name, email: user.email },
      createdAt: new Date(),
    };
    memoryStore.jobs.unshift(newJob);
    return res.status(201).json(newJob);
  }

  if (req.path.startsWith("/api/jobs/") && req.method === "PUT") {
    const user = getTokenUser();
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin role required" });
    const jobId = req.path.split("/")[3];
    const index = memoryStore.jobs.findIndex((j) => j._id === jobId || j.id === jobId);
    if (index === -1) return res.status(404).json({ message: "Job not found" });
    memoryStore.jobs[index] = { ...memoryStore.jobs[index], ...req.body };
    return res.json(memoryStore.jobs[index]);
  }

  if (req.path.startsWith("/api/jobs/") && req.method === "DELETE") {
    const user = getTokenUser();
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin role required" });
    const jobId = req.path.split("/")[3];
    memoryStore.jobs = memoryStore.jobs.filter((j) => j._id !== jobId && j.id !== jobId);
    return res.json({ message: "Job deleted successfully", id: jobId });
  }

  // Resume Routes Override for Offline mode
  if (req.path === "/api/resume" && req.method === "GET") {
    const user = getTokenUser();
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    let resume = memoryStore.resumes[user.id] || { userId: user.id, phone: "", address: "", education: "", skills: "", projects: "", experience: "" };
    return res.json({ ...resume, name: user.name, email: user.email });
  }

  if (req.path === "/api/resume" && req.method === "POST") {
    const user = getTokenUser();
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    memoryStore.resumes[user.id] = { ...memoryStore.resumes[user.id], ...req.body, userId: user.id, name: user.name, email: user.email };
    return res.json(memoryStore.resumes[user.id]);
  }

  // Application Routes Override for Offline mode
  if (req.path === "/api/applications/apply" && req.method === "POST") {
    const user = getTokenUser();
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { jobId, coverLetter } = req.body;
    const resume = memoryStore.resumes[user.id] || {};
    const newApp = {
      _id: "app_" + Date.now(),
      userId: user.id,
      jobId: memoryStore.jobs.find((j) => j._id === jobId || j.id === jobId) || { _id: jobId, title: "Job Opening", company: "Company" },
      status: "Pending",
      coverLetter: coverLetter || "",
      resumeSnapshot: { ...resume },
      createdAt: new Date(),
    };
    memoryStore.applications.unshift(newApp);
    return res.status(201).json(newApp);
  }

  if (req.path === "/api/applications/my-applications" && req.method === "GET") {
    const user = getTokenUser();
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const userApps = memoryStore.applications.filter((a) => a.userId === user.id);
    return res.json(userApps);
  }

  if (req.path === "/api/applications/admin/all" && req.method === "GET") {
    const user = getTokenUser();
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin role required" });
    const populated = memoryStore.applications.map((app) => ({
      ...app,
      userId: memoryStore.users.find((u) => u.id === app.userId) || { name: "Applicant", email: "applicant@example.com" },
    }));
    return res.json(populated);
  }

  if (req.path.startsWith("/api/applications/") && req.path.endsWith("/status") && req.method === "PUT") {
    const user = getTokenUser();
    if (!user || user.role !== "admin") return res.status(403).json({ message: "Admin role required" });
    const appId = req.path.split("/")[3];
    const appItem = memoryStore.applications.find((a) => a._id === appId);
    if (!appItem) return res.status(404).json({ message: "Application not found" });
    appItem.status = req.body.status;
    return res.json(appItem);
  }

  next();
});

// Mounted standard Mongoose routes (used when Mongo is connected)
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/resume", resumeRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", port: PORT, mongoConnected: isMongoConnected, timestamp: new Date() });
});

// Database Connection
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/jobportal";

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 })
  .then(() => {
    isMongoConnected = true;
    console.log("Connected to MongoDB database successfully.");
  })
  .catch((err) => {
    isMongoConnected = false;
    console.warn("MongoDB connection warning: Local MongoDB instance not reachable.");
    console.log("Operational in standalone mode with full demo data.");
  });

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
