import React from 'react';
import { Link } from 'react-router-dom';
import {
  Cpu,
  Database,
  FileText,
  Layers,
  ShieldCheck,
  Server,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import Layout from '../components/Layout';

const stackSections = [
  {
    title: 'Frontend Layer',
    icon: Layers,
    items: [
      'React.js 18 with Vite build tooling',
      'Tailwind CSS (dark-navy SaaS design)',
      'Axios HTTP client with upload progress tracking',
      'React Router v6 & Lucide React icons',
    ],
  },
  {
    title: 'Backend Layer',
    icon: Server,
    items: [
      'Java 21 target with Spring Boot 3.5',
      'Spring Web REST APIs & GlobalExceptionHandler',
      'Spring Data JPA + Hibernate ORM',
      'Spring Security (CORS & HTTP security headers)',
      'Apache PDFBox 3.0 for in-memory PDF extraction',
    ],
  },
  {
    title: 'AI & Data Layer',
    icon: Database,
    items: [
      'MySQL 8 database (ai_resume_analyzer)',
      'ResumeAnalysis table with structured JSON fields',
      'Google Gemini REST API invoked server-side only',
      'Environment variable secrets (.env, never in UI)',
    ],
  },
];

const endpoints = [
  { method: 'POST', path: '/api/resume/upload', purpose: 'Validate PDF & extract text via Apache PDFBox' },
  { method: 'POST', path: '/api/resume/analyze', purpose: 'Analyze resume via Gemini AI & save to MySQL' },
  { method: 'POST', path: '/api/resume/match', purpose: 'Compare resume against Job Description' },
  { method: 'GET', path: '/api/resume/dashboard', purpose: 'Fetch dashboard KPIs, skill counts & recent reports' },
  { method: 'GET', path: '/api/resume/history', purpose: 'List saved resume analyses from MySQL' },
  { method: 'GET', path: '/api/resume/{id}', purpose: 'Load detailed analysis report by ID' },
  { method: 'DELETE', path: '/api/resume/{id}', purpose: 'Delete a saved analysis record' },
  { method: 'GET/PUT', path: '/api/settings', purpose: 'Inspect health status & update AI model preferences' },
];

export default function AboutPage() {
  return (
    <Layout
      title="About Project"
      subtitle="Architecture, technology stack, REST APIs, and responsible AI principles"
    >
      <div className="space-y-6">
        <div className="glass-card p-6 sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Full-Stack Java College Mini Project</span>
              </div>
              <h2 className="mt-3 text-xl font-bold text-white">AI Resume Analyzer</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                A layered full-stack web application enabling students and job seekers to extract
                resume text from PDFs, receive structured AI improvement feedback via Google Gemini,
                measure alignment against target job descriptions, and persist history in MySQL.
              </p>
            </div>
            <Link to="/analyze" className="btn-primary shrink-0">
              <span>Try It Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {stackSections.map(({ title, icon: Icon, items }) => (
            <div key={title} className="glass-card p-6">
              <div className="flex items-center gap-2.5 text-indigo-400">
                <Icon className="h-5 w-5" />
                <h3 className="text-base font-bold text-white">{title}</h3>
              </div>
              <ul className="mt-4 space-y-2 text-xs leading-relaxed text-slate-300">
                {items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="h-5 w-5 text-violet-400" />
            <h3 className="text-base font-bold text-white">REST API Architecture</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Method</th>
                  <th className="py-2.5 pr-4 font-semibold">Endpoint</th>
                  <th className="py-2.5 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {endpoints.map((ep) => (
                  <tr key={`${ep.method}-${ep.path}`}>
                    <td className="py-2.5 pr-4 font-mono font-semibold text-indigo-300">
                      {ep.method}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-slate-200">{ep.path}</td>
                    <td className="py-2.5 text-slate-300">{ep.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="glass-card p-6">
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
              <h3 className="text-base font-bold text-white">Privacy & Ethical AI Rules</h3>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
              <li>• Uploaded PDF files are processed in memory and not stored on disk.</li>
              <li>• Gemini API keys remain exclusively on the Spring Boot backend via env vars.</li>
              <li>• Scores and match percentages are indicative AI estimates, not hiring verdicts.</li>
              <li>• Rewrite suggestions strictly avoid inventing fake qualifications or experience.</li>
            </ul>
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center gap-2 text-sky-400">
              <FileText className="h-5 w-5" />
              <h3 className="text-base font-bold text-white">Database Schema (ResumeAnalysis)</h3>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">
              Stored in MySQL database <code className="text-indigo-300">ai_resume_analyzer</code>{' '}
              containing <code className="text-slate-200">id</code>,{' '}
              <code className="text-slate-200">filename</code>,{' '}
              <code className="text-slate-200">extractedText</code>,{' '}
              <code className="text-slate-200">resumeScore</code>,{' '}
              <code className="text-slate-200">professionalSummary</code>,{' '}
              <code className="text-slate-200">technicalSkills</code>,{' '}
              <code className="text-slate-200">strengths</code>,{' '}
              <code className="text-slate-200">weaknesses</code>,{' '}
              <code className="text-slate-200">suggestions</code>,{' '}
              <code className="text-slate-200">matchPercentage</code>, and{' '}
              <code className="text-slate-200">createdAt</code>.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
