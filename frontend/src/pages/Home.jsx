import React from "react";
import { Link } from "react-router-dom";
import { Search, FileText, ShieldCheck, Download, Sparkles, Briefcase, ArrowRight, CheckCircle2, Star } from "lucide-react";

function Home({ user }) {
  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-12 lg:py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/15 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Full-Stack MERN Architecture with Live Resume PDF Engine
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
            Discover Opportunities & Build <br />
            <span className="gradient-text">Interactive Live Resumes</span>
          </h1>

          <p className="text-slate-300 text-base sm:text-xl max-w-3xl mx-auto leading-relaxed">
            The next-generation career ecosystem for job seekers and recruiters. Browse verified engineering jobs, craft your live resume with instant A4 PDF export, and track application responses in real-time.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/jobs"
              className="btn-primary text-base px-8 py-3.5 flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <Search className="w-5 h-5" />
              Explore Job Listings
            </Link>

            <Link
              to={user ? "/dashboard" : "/auth"}
              className="glass-panel hover:bg-slate-800 text-white font-semibold px-8 py-3.5 rounded-xl border border-slate-700 hover:border-indigo-500/50 transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <FileText className="w-5 h-5 text-indigo-400" />
              Launch Resume Builder
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white">Engineered For Efficiency</h2>
          <p className="text-slate-400 text-sm mt-2">Comprehensive job matching and resume compilation in one place</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card p-8 rounded-2xl border border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Smart Search & Filters</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Filter developer jobs instantly by position title, company name, location, minimum compensation slider, and employment contract types.
            </p>
          </div>

          <div className="glass-card p-8 rounded-2xl border border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
              <Download className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">1-Click PDF Resume Export</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Powered by html2canvas + jsPDF. Edit your profile inputs on the left and see an accurate live preview before downloading a crisp PDF copy.
            </p>
          </div>

          <div className="glass-card p-8 rounded-2xl border border-slate-800 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Dual Role Recruiter Suite</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Recruiters can post job listings, review applicant resume snapshots, and approve or reject submissions seamlessly.
            </p>
          </div>
        </div>
      </section>

      {/* Tech Stack Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-xl font-bold text-white">Powered by Full MERN Tech Stack</h3>
            <p className="text-slate-400 text-sm">MongoDB Schemas • Express API Routes • React ForwardRef • Node JWT Auth</p>
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {["MongoDB", "Express.js", "React.js", "Node.js", "Mongoose", "JWT Auth", "bcryptjs", "html2canvas", "jsPDF"].map((tech) => (
              <span key={tech} className="px-3 py-1 bg-slate-800 text-slate-300 text-xs font-semibold rounded-lg border border-slate-700">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
