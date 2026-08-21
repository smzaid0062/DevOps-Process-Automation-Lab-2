import React, { useRef, useState, useEffect } from "react";
import Resume from "./Resume";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import axios from "axios";
import { Download, Save, User, Briefcase, FileText, CheckCircle2, Clock, XCircle, Sparkles, Phone, MapPin, GraduationCap, Code, FolderGit2 } from "lucide-react";

function Dashboard() {
  const resumeRef = useRef();
  const [activeTab, setActiveTab] = useState("builder"); // 'builder' | 'applications'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [applications, setApplications] = useState([]);

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    education: "",
    skills: "",
    projects: "",
    experience: "",
  });

  useEffect(() => {
    fetchResumeData();
    fetchMyApplications();
  }, []);

  const fetchResumeData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/api/resume", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserData(res.data);
    } catch (err) {
      console.error("Error loading resume profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/api/applications/my-applications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApplications(res.data);
    } catch (err) {
      console.error("Error loading applications:", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("/api/resume", userData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserData(res.data);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert("Failed to save resume: " + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  // Required prompt PDF export implementation
  const downloadResume = async () => {
    if (!resumeRef.current) {
      console.error('resumeRef is null');
      alert('Resume component not ready');
      return;
    }
    console.log('Starting PDF generation', { width: resumeRef.current.offsetWidth, height: resumeRef.current.offsetHeight });
    try {
      const canvas = await html2canvas(resumeRef.current, {
        scale: 2,
        useCORS: true,
        logging: true,
        allowTaint: false,
        backgroundColor: null,
      });
      console.log('Canvas created', canvas);
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("Resume.pdf");
      console.log('PDF saved successfully');
    } catch (err) {
      console.error('Resume download failed:', err);
      alert('Failed to generate PDF. See console for details.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-semibold rounded-full border border-indigo-500/30">
              Applicant Portal
            </span>
            <span className="text-slate-400 text-sm">Welcome back, {userData.name}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Applicant Dashboard</h1>
          <p className="text-slate-400 mt-1">Manage your interactive live resume, download PDF copy & track applications.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={downloadResume}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-500/20 transition-all transform hover:-translate-y-0.5"
          >
            <Download className="w-5 h-5" />
            Download Resume PDF
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-700/60 mb-8 gap-4">
        <button
          onClick={() => setActiveTab("builder")}
          className={`flex items-center gap-2 pb-3 font-medium transition-all relative ${activeTab === "builder" ? "text-indigo-400 border-b-2 border-indigo-500 font-semibold" : "text-slate-400 hover:text-slate-200"
            }`}
        >
          <FileText className="w-5 h-5" />
          Interactive Resume Builder
        </button>
        <button
          onClick={() => setActiveTab("applications")}
          className={`flex items-center gap-2 pb-3 font-medium transition-all relative ${activeTab === "applications" ? "text-indigo-400 border-b-2 border-indigo-500 font-semibold" : "text-slate-400 hover:text-slate-200"
            }`}
        >
          <Briefcase className="w-5 h-5" />
          My Applications ({applications.length})
        </button>
      </div>

      {activeTab === "builder" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Input Form */}
          <div className="lg:col-span-5 glass-panel p-6 rounded-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-700/60 pb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                Resume Editor
              </h2>
              {saveSuccess && (
                <span className="text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
                </span>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-400" /> Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={userData.name || ""}
                  disabled
                  className="w-full bg-slate-800/60 border border-slate-700 rounded-lg px-3.5 py-2 text-slate-400 text-sm cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-indigo-400" /> Phone
                  </label>
                  <input
                    type="text"
                    name="phone"
                    value={userData.phone || ""}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 123-4567"
                    className="w-full bg-slate-800/80 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3.5 py-2 text-slate-100 text-sm transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400" /> Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={userData.address || ""}
                    onChange={handleInputChange}
                    placeholder="San Francisco, CA"
                    className="w-full bg-slate-800/80 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3.5 py-2 text-slate-100 text-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-400" /> Education
                </label>
                <textarea
                  name="education"
                  rows={2}
                  value={userData.education || ""}
                  onChange={handleInputChange}
                  placeholder="Degree, Major - University (Year)"
                  className="w-full bg-slate-800/80 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3.5 py-2 text-slate-100 text-sm transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-indigo-400" /> Skills
                </label>
                <textarea
                  name="skills"
                  rows={2}
                  value={userData.skills || ""}
                  onChange={handleInputChange}
                  placeholder="React, Node.js, MongoDB, JavaScript, CSS3..."
                  className="w-full bg-slate-800/80 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3.5 py-2 text-slate-100 text-sm transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <FolderGit2 className="w-3.5 h-3.5 text-indigo-400" /> Projects
                </label>
                <textarea
                  name="projects"
                  rows={3}
                  value={userData.projects || ""}
                  onChange={handleInputChange}
                  placeholder="Project Title - Description and technologies used..."
                  className="w-full bg-slate-800/80 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3.5 py-2 text-slate-100 text-sm transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-indigo-400" /> Work Experience
                </label>
                <textarea
                  name="experience"
                  rows={3}
                  value={userData.experience || ""}
                  onChange={handleInputChange}
                  placeholder="Role @ Company - Key responsibilities and accomplishments..."
                  className="w-full bg-slate-800/80 border border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg px-3.5 py-2 text-slate-100 text-sm transition-all"
                />
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "Saving Profile..." : "Save Resume Details"}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Live PDF / Print Preview */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                Live Preview (A4 Printable View)
              </h3>
              <span className="text-xs text-slate-500">Real-time dynamic sync</span>
            </div>

            <div className="bg-slate-950/60 p-4 sm:p-6 rounded-2xl border border-slate-800 overflow-x-auto shadow-2xl">
              {/* Exactly passes forwardRef to Resume */}
              <Resume ref={resumeRef} userData={userData} />
            </div>
          </div>
        </div>
      )}

      {activeTab === "applications" && (
        <div className="glass-panel p-6 rounded-2xl">
          <h2 className="text-xl font-bold text-white mb-6">Your Submitted Applications</h2>
          {applications.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Briefcase className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-lg">No job applications submitted yet.</p>
              <p className="text-sm text-slate-500 mt-1">Browse available job listings to apply!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div key={app._id} className="glass-card p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{app.jobId?.title || "Job Listing"}</h3>
                    <p className="text-sm text-indigo-400">{app.jobId?.company} • {app.jobId?.location}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Applied on: {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${app.status === "Accepted"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                          : app.status === "Rejected"
                            ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                            : "bg-amber-500/10 text-amber-400 border-amber-500/30"
                        }`}
                    >
                      {app.status === "Accepted" && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {app.status === "Rejected" && <XCircle className="w-3.5 h-3.5" />}
                      {app.status === "Pending" && <Clock className="w-3.5 h-3.5" />}
                      {app.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
