import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  FileText,
  Target,
  Database,
  ShieldCheck,
  ArrowRight,
  Cpu,
  CheckCircle2,
  BarChart3,
} from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'Apache PDFBox Extraction',
    description:
      'Validates PDF signatures, rejects invalid or encrypted files, and extracts structured resume text in memory without storing raw files on disk.',
    accent: 'from-sky-500/20 to-indigo-500/10 text-sky-400 border-sky-500/30',
  },
  {
    icon: Cpu,
    title: 'Google Gemini AI Analysis',
    description:
      'Generates an indicative quality rating, skill detection, strengths & gaps breakdown, and truthful rewrite suggestions exclusively through Spring Boot.',
    accent: 'from-indigo-500/20 to-violet-500/10 text-indigo-400 border-indigo-500/30',
  },
  {
    icon: Target,
    title: 'Job Description Matching',
    description:
      'Compares your resume directly against any target job description to highlight matching skills, missing requirements, and relevance guidance.',
    accent: 'from-violet-500/20 to-fuchsia-500/10 text-violet-400 border-violet-500/30',
  },
  {
    icon: Database,
    title: 'MySQL Persistent History',
    description:
      'Stores structured reports in MySQL via Spring Data JPA so you can track average scores, revisit past evaluations, and manage records anytime.',
    accent: 'from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/30',
  },
];

const steps = [
  {
    step: '01',
    title: 'Upload PDF Resume',
    detail: 'Drag & drop a PDF resume up to 5 MB. Apache PDFBox validates and extracts readable text instantly.',
  },
  {
    step: '02',
    title: 'Run Gemini Evaluation',
    detail: 'Spring Boot sends structured prompts to Google Gemini AI and validates the JSON report schema.',
  },
  {
    step: '03',
    title: 'Match & Improve Truthfully',
    detail: 'Inspect skill gaps against a job description and review rewritten summaries without fabricated claims.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#070b16] text-slate-100 overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-48 left-1/3 h-[500px] w-[500px] rounded-full bg-indigo-600/15 blur-[140px]" />
        <div className="absolute top-1/2 -right-32 h-[420px] w-[420px] rounded-full bg-violet-600/15 blur-[140px]" />
      </div>

      {/* Top Navigation */}
      <header className="relative z-10 border-b border-slate-800/80 bg-[#070b16]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-500 shadow-lg shadow-indigo-500/30">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-white">
                AI Resume Analyzer
              </span>
              <span className="hidden sm:block text-[11px] text-slate-400">
                Full Stack Java + React + Gemini
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/about"
              className="hidden sm:inline-block text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              About Project
            </Link>
            <Link
              to="/settings"
              className="hidden sm:inline-block text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Settings
            </Link>
            <Link to="/dashboard" className="btn-secondary">
              Dashboard
            </Link>
            <Link to="/analyze" className="btn-primary">
              Analyze Resume
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Spring Boot · Apache PDFBox · Google Gemini · MySQL</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
            Smart Resume Insights &{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text text-transparent">
              Job Role Alignment
            </span>
          </h1>

          <p className="mt-6 text-base leading-relaxed text-slate-300 sm:text-lg">
            Upload your PDF resume to extract structured skills, identify content gaps, compare against
            target job descriptions, and receive truthful, actionable writing improvements powered by
            Google Gemini AI.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link to="/analyze" className="btn-primary px-7 py-3.5 text-base">
              <span>Analyze Your Resume</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/dashboard" className="btn-secondary px-7 py-3.5 text-base">
              <BarChart3 className="h-4 w-4 text-indigo-400" />
              <span>Open Dashboard</span>
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Server-side Gemini API integration
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              No permanent PDF file storage
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Indicative AI guidance only
            </span>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description, accent }) => (
            <div key={title} className="glass-card-hover p-6">
              <div
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${accent}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
            </div>
          ))}
        </div>

        {/* Workflow Steps */}
        <div className="mt-20 glass-card p-8 lg:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                End-to-End Pipeline
              </p>
              <h2 className="mt-1 text-2xl font-bold text-white">How It Works</h2>
            </div>
            <Link
              to="/match"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300 hover:text-indigo-200"
            >
              <span>Try Job Description Matching</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map(({ step, title, detail }) => (
              <div
                key={step}
                className="rounded-xl border border-slate-800/80 bg-navy-950/70 p-5"
              >
                <span className="font-mono text-xs font-bold text-indigo-400">STEP {step}</span>
                <h3 className="mt-2 text-base font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Ethical AI Note */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-500/25 bg-indigo-950/30 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-indigo-400" />
            <div>
              <h3 className="text-sm font-semibold text-white">Responsible AI Evaluation</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                Scores and job match percentages are indicative AI assessments designed to help refine
                your resume. Suggestions never invent qualifications, degrees, or work experience.
              </p>
            </div>
          </div>
          <Link to="/about" className="btn-secondary shrink-0 text-xs">
            Read Architecture
          </Link>
        </div>
      </section>
    </div>
  );
}
