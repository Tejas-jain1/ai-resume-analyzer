import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FileSearch,
  Target,
  History,
  Info,
  Settings,
  Sparkles,
  X,
  ArrowLeft,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analyze', label: 'Analyze Resume', icon: FileSearch },
  { to: '/match', label: 'Job Match', icon: Target },
  { to: '/history', label: 'Analysis History', icon: History },
  { to: '/about', label: 'About Project', icon: Info },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  const sidebarBody = (
    <div className="flex h-full flex-col justify-between bg-navy-900/95 px-4 py-6 border-r border-slate-800/80">
      <div>
        <div className="flex items-center justify-between px-2 mb-8">
          <Link to="/" className="flex items-center gap-3 group" onClick={onClose}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-500 shadow-lg shadow-indigo-500/30 transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-white">
                AI Resume Analyzer
              </span>
              <span className="block text-[11px] font-medium text-indigo-300/80">
                Gemini + Spring Boot
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1.5">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600/25 via-violet-600/20 to-transparent text-white border border-indigo-500/40 shadow-glow'
                    : 'text-slate-400 hover:bg-navy-800/70 hover:text-slate-100 border border-transparent'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 text-indigo-400" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 pt-6 border-t border-slate-800/80">
        <div className="rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/60 to-navy-950 p-3.5">
          <p className="text-xs font-semibold text-indigo-200">Indicative AI Scoring</p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            Feedback is AI-assisted guidance based solely on your uploaded resume text.
          </p>
        </div>

        <Link
          to="/"
          onClick={onClose}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-navy-800/60 hover:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Landing Page</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarBody}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{sidebarBody}</aside>
        </div>
      )}
    </>
  );
}
