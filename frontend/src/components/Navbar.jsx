import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Briefcase, User, LogOut, FileText, PlusCircle, ShieldCheck, Search } from "lucide-react";

function Navbar({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogoutClick = () => {
    onLogout();
    navigate("/auth");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass-panel sticky top-0 z-50 border-b border-slate-800 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-white group-hover:text-indigo-300 transition-colors">
                Career<span className="gradient-text">Craft</span>
              </span>
              <span className="block text-[10px] text-slate-400 font-semibold tracking-wider uppercase -mt-1">
                Job Portal & Resume Engine
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/jobs"
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                isActive("/jobs") ? "text-indigo-400 font-semibold" : "text-slate-300 hover:text-white"
              }`}
            >
              <Search className="w-4 h-4" />
              Explore Jobs
            </Link>

            {user && user.role === "applicant" && (
              <Link
                to="/dashboard"
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  isActive("/dashboard") ? "text-indigo-400 font-semibold" : "text-slate-300 hover:text-white"
                }`}
              >
                <FileText className="w-4 h-4" />
                Resume & Dashboard
              </Link>
            )}

            {user && user.role === "admin" && (
              <Link
                to="/admin"
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  isActive("/admin") ? "text-indigo-400 font-semibold" : "text-slate-300 hover:text-white"
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Recruiter Portal
              </Link>
            )}
          </div>

          {/* User actions */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-sm font-semibold text-white">{user.name}</span>
                  <span className="text-[11px] text-indigo-400 capitalize font-medium flex items-center justify-end gap-1">
                    {user.role === "admin" ? <ShieldCheck className="w-3 h-3 text-purple-400" /> : <User className="w-3 h-3 text-indigo-400" />}
                    {user.role}
                  </span>
                </div>

                <button
                  onClick={handleLogoutClick}
                  className="flex items-center gap-1.5 bg-slate-800/80 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-slate-700 hover:border-rose-500/40 text-xs font-semibold px-3 py-2 rounded-lg transition-all"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="btn-primary text-sm flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
