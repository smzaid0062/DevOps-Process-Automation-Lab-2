import React from "react";
import { Briefcase, Heart } from "lucide-react";

function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950/80 py-8 mt-16 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center text-white text-xs">
            <Briefcase className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-slate-200">CareerCraft Job Portal</span>
          <span className="text-slate-600">|</span>
          <span className="text-xs text-slate-500">MERN Stack Architecture & Interactive Resume Engine</span>
        </div>

        <div className="flex items-center gap-1 text-xs text-slate-500">
          Built with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> React, Node.js, Express, Mongoose & jsPDF
        </div>
      </div>
    </footer>
  );
}

export default Footer;
