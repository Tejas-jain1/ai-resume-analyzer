import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, PlusCircle, Sparkles } from 'lucide-react';
import Sidebar from './Sidebar';

export default function Layout({ title, subtitle, actions, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#070b16] text-slate-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-violet-600/10 blur-[130px]" />
      </div>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="relative lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#070b16]/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-slate-800 bg-navy-900 p-2 text-slate-300 hover:border-indigo-500/40 hover:text-white lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs text-slate-400 sm:text-sm">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {actions}
              <Link to="/analyze" className="btn-primary hidden sm:inline-flex">
                <PlusCircle className="h-4 w-4" />
                <span>Analyze Resume</span>
              </Link>
              <Link
                to="/analyze"
                className="btn-primary px-3 py-2 sm:hidden"
                aria-label="Analyze Resume"
              >
                <Sparkles className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
