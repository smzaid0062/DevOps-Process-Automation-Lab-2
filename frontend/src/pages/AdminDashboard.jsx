import React, { useState, useEffect } from "react";
import axios from "axios";
import { PlusCircle, Edit, Trash2, ShieldCheck, User, CheckCircle2, XCircle, Clock, Briefcase, FileText, Sparkles, Building2, MapPin, DollarSign, X } from "lucide-react";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("myJobs"); // 'myJobs' | 'applications'
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Job Form State (Create / Edit)
  const [showModal, setShowModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    salary: "",
    salaryMin: 50000,
    jobType: "Full-time",
    description: "",
    requirements: "",
  });

  // Selected candidate resume preview modal
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/jobs");
      setJobs(res.data);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/api/applications/admin/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApplications(res.data);
    } catch (err) {
      console.error("Error fetching applications:", err);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingJobId(null);
    setFormData({
      title: "",
      company: "",
      location: "",
      salary: "",
      salaryMin: 50000,
      jobType: "Full-time",
      description: "",
      requirements: "",
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (job) => {
    setEditingJobId(job._id);
    setFormData({
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      salaryMin: job.salaryMin || 50000,
      jobType: job.jobType || "Full-time",
      description: job.description,
      requirements: job.requirements || "",
    });
    setShowModal(true);
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job listing?")) return;
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`/api/jobs/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchJobs();
    } catch (err) {
      alert("Error deleting job: " + (err.response?.data?.message || err.message));
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (editingJobId) {
        await axios.put(`/api/jobs/${editingJobId}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post("/api/jobs", formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setShowModal(false);
      fetchJobs();
    } catch (err) {
      alert("Error saving job listing: " + (err.response?.data?.message || err.message));
    }
  };

  const handleStatusChange = async (applicationId, status) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `/api/applications/${applicationId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchApplications();
    } catch (err) {
      alert("Error updating application status: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Recruiter Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-xs font-semibold rounded-full border border-purple-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Recruiter & Admin Portal
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Recruiter Management Console</h1>
          <p className="text-slate-400 mt-1">Post and edit job listings, review applicant resume profiles, and manage candidate statuses.</p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-purple-500/25 transition-all transform hover:-translate-y-0.5"
        >
          <PlusCircle className="w-5 h-5" />
          Post New Job Opening
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab("myJobs")}
          className={`pb-3 text-sm font-semibold transition-all flex items-center gap-2 ${
            activeTab === "myJobs" ? "text-purple-400 border-b-2 border-purple-500" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Manage Jobs ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab("applications")}
          className={`pb-3 text-sm font-semibold transition-all flex items-center gap-2 ${
            activeTab === "applications" ? "text-purple-400 border-b-2 border-purple-500" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <FileText className="w-4 h-4" />
          Applicant Submissions ({applications.length})
        </button>
      </div>

      {/* Tab Content: Job Postings */}
      {activeTab === "myJobs" && (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job._id} className="glass-card p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-800">
              <div className="space-y-1">
                <span className="px-2.5 py-0.5 bg-slate-800 text-slate-300 text-xs font-semibold rounded-md border border-slate-700">
                  {job.jobType}
                </span>
                <h3 className="text-xl font-bold text-white">{job.title}</h3>
                <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                  <span>🏢 {job.company}</span>
                  <span>📍 {job.location}</span>
                  <span className="text-emerald-400 font-semibold">💰 {job.salary}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleOpenEditModal(job)}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-700 transition-all"
                >
                  <Edit className="w-4 h-4 text-indigo-400" />
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteJob(job._id)}
                  className="flex items-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold px-3.5 py-2 rounded-xl border border-rose-500/30 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab Content: Applicant Submissions */}
      {activeTab === "applications" && (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="glass-panel p-12 text-center text-slate-400 rounded-2xl">
              <FileText className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-lg">No applicant submissions received yet.</p>
            </div>
          ) : (
            applications.map((app) => (
              <div key={app._id} className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{app.userId?.name}</h3>
                    <p className="text-xs text-slate-400">{app.userId?.email} • Applied for <span className="text-indigo-400 font-semibold">{app.jobId?.title}</span></p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setSelectedCandidate(app)}
                      className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1 transition-all"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Inspect Candidate Resume Snapshot
                    </button>

                    {/* Status dropdown controls */}
                    <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                      <button
                        onClick={() => handleStatusChange(app._id, "Accepted")}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-lg flex items-center gap-1 transition-all ${
                          app.status === "Accepted"
                            ? "bg-emerald-500 text-white shadow"
                            : "text-slate-400 hover:text-emerald-400"
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => handleStatusChange(app._id, "Pending")}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-lg flex items-center gap-1 transition-all ${
                          app.status === "Pending"
                            ? "bg-amber-500 text-white shadow"
                            : "text-slate-400 hover:text-amber-400"
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" /> Pending
                      </button>
                      <button
                        onClick={() => handleStatusChange(app._id, "Rejected")}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-lg flex items-center gap-1 transition-all ${
                          app.status === "Rejected"
                            ? "bg-rose-500 text-white shadow"
                            : "text-slate-400 hover:text-rose-400"
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                </div>

                {app.coverLetter && (
                  <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/60">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                      Applicant Note / Cover Message
                    </span>
                    <p className="text-slate-300 text-xs italic">"{app.coverLetter}"</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Create / Edit Job Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-2xl p-6 rounded-3xl space-y-6 relative border border-indigo-500/40 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-white">
                {editingJobId ? "Edit Job Listing" : "Post New Job Listing"}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Job Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Senior React Developer"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. TechCorp Inc."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Location</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g. Remote / NYC"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Salary Range Display</label>
                  <input
                    type="text"
                    required
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    placeholder="e.g. $100k - $130k / year"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Employment Type</label>
                  <select
                    value={formData.jobType}
                    onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 text-sm"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Remote">Remote</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Job Description</label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Overview of duties, team culture, and objectives..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Requirements & Skillset</label>
                <textarea
                  rows={3}
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  placeholder="Prerequisites, frameworks, and experience guidelines..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-100 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-sm font-semibold hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-sm px-6 py-2">
                  {editingJobId ? "Save Changes" : "Post Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Candidate Resume Inspector Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-2xl p-6 rounded-3xl space-y-4 relative border border-purple-500/40 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">{selectedCandidate.userId?.name}'s Resume</h3>
                <p className="text-xs text-indigo-400">{selectedCandidate.userId?.email}</p>
              </div>
              <button onClick={() => setSelectedCandidate(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Resume Details Render */}
            <div className="bg-white text-slate-900 p-6 rounded-xl space-y-4 font-sans text-sm">
              <div className="border-b pb-3">
                <h2 className="text-2xl font-bold text-slate-900">{selectedCandidate.userId?.name}</h2>
                <p className="text-xs text-slate-600">Email: {selectedCandidate.userId?.email} | Phone: {selectedCandidate.resumeSnapshot?.phone || "N/A"}</p>
                <p className="text-xs text-slate-600">Address: {selectedCandidate.resumeSnapshot?.address || "N/A"}</p>
              </div>

              <div>
                <h4 className="font-bold text-indigo-600 uppercase text-xs">Education</h4>
                <p className="whitespace-pre-line text-xs">{selectedCandidate.resumeSnapshot?.education || "N/A"}</p>
              </div>

              <div>
                <h4 className="font-bold text-indigo-600 uppercase text-xs">Skills</h4>
                <p className="whitespace-pre-line text-xs">{selectedCandidate.resumeSnapshot?.skills || "N/A"}</p>
              </div>

              <div>
                <h4 className="font-bold text-indigo-600 uppercase text-xs">Projects</h4>
                <p className="whitespace-pre-line text-xs">{selectedCandidate.resumeSnapshot?.projects || "N/A"}</p>
              </div>

              <div>
                <h4 className="font-bold text-indigo-600 uppercase text-xs">Experience</h4>
                <p className="whitespace-pre-line text-xs">{selectedCandidate.resumeSnapshot?.experience || "N/A"}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
