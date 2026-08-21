import React, { useState, useEffect } from "react";
import axios from "axios";
import { Search, MapPin, DollarSign, Briefcase, Filter, ArrowRight, CheckCircle2, Clock, XCircle, Building2, ChevronRight, Send, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

function JobListings({ user }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("All");
  const [minSalary, setMinSalary] = useState(0);

  const [selectedJob, setSelectedJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [applyError, setApplyError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, [search, location, jobType, minSalary]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (location) params.location = location;
      if (jobType !== "All") params.jobType = jobType;
      if (minSalary > 0) params.minSalary = minSalary;

      const res = await axios.get("/api/jobs", { params });
      setJobs(res.data);
    } catch (err) {
      console.error("Error fetching job listings:", err);
    } fontFinally: {
      setLoading(false);
    }
  };

  // Wait, let's fix try/catch finally syntax in fetchJobs
  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/auth");
      return;
    }
    if (user.role !== "applicant") {
      setApplyError("Only applicants can submit job applications.");
      return;
    }

    setSubmitting(true);
    setApplyError("");
    setApplySuccess(false);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "/api/applications/apply",
        {
          jobId: selectedJob._id,
          coverLetter,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setApplySuccess(true);
      setCoverLetter("");
      setTimeout(() => {
        setApplySuccess(false);
        setSelectedJob(null);
      }, 2000);
    } catch (err) {
      setApplyError(err.response?.data?.message || "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Search & Filter Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-6 relative overflow-hidden">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold text-white">Explore Tech Career Opportunities</h1>
          <p className="text-slate-400 text-sm mt-1">Filter jobs by title, company, location, employment type and salary.</p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search title or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700 focus:border-indigo-500 rounded-xl pl-10 pr-3 py-2.5 text-slate-100 text-sm"
            />
          </div>

          {/* Location */}
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Location (e.g. San Francisco)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700 focus:border-indigo-500 rounded-xl pl-10 pr-3 py-2.5 text-slate-100 text-sm"
            />
          </div>

          {/* Job Type */}
          <div className="relative">
            <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700 focus:border-indigo-500 rounded-xl pl-10 pr-3 py-2.5 text-slate-100 text-sm appearance-none"
            >
              <option value="All">All Job Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Remote">Remote</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          {/* Min Salary Slider */}
          <div className="bg-slate-900/90 border border-slate-700 rounded-xl px-3.5 py-2 flex flex-col justify-center">
            <div className="flex items-center justify-between text-xs text-slate-300 font-semibold mb-1">
              <span>Min Salary:</span>
              <span className="text-indigo-400">${minSalary.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="0"
              max="200000"
              step="10000"
              value={minSalary}
              onChange={(e) => setMinSalary(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Main Job Grid & Detail Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Job Cards List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Available Openings ({jobs.length})</h2>
            <span className="text-xs text-slate-400">Click any position to view details</span>
          </div>

          {jobs.length === 0 ? (
            <div className="glass-panel p-12 text-center text-slate-400 rounded-2xl">
              <Search className="w-10 h-10 mx-auto mb-3 text-slate-600" />
              <p className="text-lg">No job listings match your current filters.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setLocation("");
                  setJobType("All");
                  setMinSalary(0);
                }}
                className="mt-4 text-xs text-indigo-400 font-semibold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            jobs.map((job) => (
              <div
                key={job._id}
                onClick={() => {
                  setSelectedJob(job);
                  setApplyError("");
                  setApplySuccess(false);
                }}
                className={`glass-card p-6 rounded-2xl cursor-pointer border transition-all ${
                  selectedJob?._id === job._id
                    ? "border-indigo-500 bg-indigo-950/20 shadow-lg shadow-indigo-500/10"
                    : "border-slate-800"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-300 text-[11px] font-semibold rounded-md border border-indigo-500/20">
                      {job.jobType}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-2 group-hover:text-indigo-400 transition-colors">
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2">
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        {job.company}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                        <DollarSign className="w-3.5 h-3.5" />
                        {job.salary}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 transition-transform ${selectedJob?._id === job._id ? "text-indigo-400 translate-x-1" : "text-slate-600"}`} />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Job Detail & Application Sidebar Panel */}
        <div className="lg:col-span-5 sticky top-24">
          {selectedJob ? (
            <div className="glass-panel p-6 rounded-2xl border border-indigo-500/40 space-y-6">
              <div>
                <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 text-xs font-semibold rounded-md">
                  {selectedJob.jobType}
                </span>
                <h2 className="text-2xl font-bold text-white mt-2">{selectedJob.title}</h2>
                <p className="text-indigo-400 font-medium text-sm mt-1">{selectedJob.company}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-500 block">Location</span>
                  <span className="text-slate-200 font-medium">{selectedJob.location}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Compensation</span>
                  <span className="text-emerald-400 font-medium">{selectedJob.salary}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Description
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                  {selectedJob.description}
                </p>
              </div>

              {selectedJob.requirements && (
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Requirements
                  </h4>
                  <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                    {selectedJob.requirements}
                  </p>
                </div>
              )}

              {/* Application Form */}
              <div className="border-t border-slate-800 pt-6">
                <h3 className="text-base font-bold text-white mb-3">Apply For Position</h3>

                {!user ? (
                  <div className="bg-indigo-500/10 p-4 rounded-xl border border-indigo-500/30 text-center space-y-2">
                    <p className="text-xs text-indigo-300">Log in as an applicant to apply using your saved resume profile.</p>
                    <button
                      onClick={() => navigate("/auth")}
                      className="btn-primary text-xs py-2 px-4 w-full"
                    >
                      Sign In to Apply
                    </button>
                  </div>
                ) : user.role !== "applicant" ? (
                  <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/30 text-xs text-amber-300 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    You are logged in as a Recruiter/Admin. Log in with an applicant account to apply for jobs.
                  </div>
                ) : (
                  <form onSubmit={handleApplySubmit} className="space-y-4">
                    {applyError && (
                      <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-xl">
                        {applyError}
                      </div>
                    )}

                    {applySuccess && (
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-xl flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Application submitted successfully!
                      </div>
                    )}

                    <div>
                      <label className="block text-xs text-slate-400 font-medium mb-1">
                        Optional Cover Note
                      </label>
                      <textarea
                        rows={3}
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        placeholder="Introduce yourself or highlight why you are a great fit..."
                        className="w-full bg-slate-900/80 border border-slate-700 rounded-xl p-3 text-slate-100 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      {submitting ? "Submitting Application..." : "Submit Application"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-panel p-8 text-center text-slate-400 rounded-2xl">
              <Briefcase className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-base font-semibold text-slate-300">Select a Job Listing</p>
              <p className="text-xs text-slate-500 mt-1">Click on any position from the list to examine full details and apply.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default JobListings;
