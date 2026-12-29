import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileCheck2,
  Award,
  Target,
  Sparkles,
  ArrowRight,
  Clock,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';
import Layout from '../components/Layout';
import ErrorAlert from '../components/ErrorAlert';
import LoadingOverlay from '../components/LoadingOverlay';
import SkillBadge from '../components/SkillBadge';
import { ProgressBar } from '../components/MatchChart';
import { resumeService } from '../services/resumeService';
import { settingsService } from '../services/settingsService';
import { extractErrorMessage } from '../services/api';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [dashboardData, settingsData] = await Promise.all([
          resumeService.getDashboardStats(),
          settingsService.getSettings().catch(() => null),
        ]);
        if (!active) return;
        setStats(dashboardData);
        setSettings(settingsData);
      } catch (err) {
        if (!active) return;
        setError(extractErrorMessage(err, 'Failed to load dashboard metrics.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const formatDate = (isoString) => {
    if (!isoString) return '—';
    return new Date(isoString).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Layout
      title="Dashboard"
      subtitle="Welcome back — review resume quality metrics, recent evaluations, and AI readiness"
    >
      {loading ? (
        <LoadingOverlay
          title="Loading Dashboard Metrics"
          subtitle="Fetching analysis history and statistics from MySQL..."
        />
      ) : (
        <div className="space-y-6">
          <ErrorAlert message={error} onDismiss={() => setError('')} showSettingsLink />

          {/* Welcome Banner */}
          <div className="glass-card relative overflow-hidden p-6 sm:p-8 border-indigo-500/25 bg-gradient-to-br from-indigo-950/60 via-navy-900 to-navy-950">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Resume Workspace
                </span>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Welcome to AI Resume Analyzer
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  Upload a PDF resume for structured Gemini feedback, compare skill alignment against
                  job descriptions, and track improvements over time.
                </p>
                {stats?.indicativeDisclaimer && (
                  <p className="mt-3 text-xs text-indigo-200/80">
                    Note: {stats.indicativeDisclaimer}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <Link to="/analyze" className="btn-primary px-6 py-3">
                  <Sparkles className="h-4 w-4" />
                  <span>Quick Analyze Resume</span>
                </Link>
                <Link to="/match" className="btn-secondary px-5 py-3">
                  <Target className="h-4 w-4 text-violet-400" />
                  <span>Match Job Description</span>
                </Link>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="glass-card-hover p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Total Resumes Analyzed
                </span>
                <div className="rounded-lg bg-indigo-500/15 p-2 text-indigo-400">
                  <FileCheck2 className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {stats?.totalResumesAnalyzed ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-400">Saved in MySQL history</p>
            </div>

            <div className="glass-card-hover p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Average Resume Score
                </span>
                <div className="rounded-lg bg-emerald-500/15 p-2 text-emerald-400">
                  <Award className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {stats?.totalResumesAnalyzed ? `${stats.averageResumeScore}/100` : '—'}
              </p>
              <div className="mt-2">
                <ProgressBar
                  value={stats?.averageResumeScore ?? 0}
                  colorClass="from-emerald-500 to-teal-400"
                />
              </div>
            </div>

            <div className="glass-card-hover p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Average JD Match
                </span>
                <div className="rounded-lg bg-violet-500/15 p-2 text-violet-400">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-white">
                {stats?.averageMatchPercentage != null ? `${stats.averageMatchPercentage}%` : '—'}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {stats?.averageMatchPercentage != null
                  ? 'Indicative alignment across matched resumes'
                  : 'Run a job match to compute average'}
              </p>
            </div>

            <div className="glass-card-hover p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Backend Services
                </span>
                <div className="rounded-lg bg-sky-500/15 p-2 text-sky-400">
                  <Cpu className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Gemini AI</span>
                  {settings?.geminiConfigured ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Ready ({settings.activeModel})
                    </span>
                  ) : (
                    <Link
                      to="/settings"
                      className="inline-flex items-center gap-1 font-semibold text-amber-400 hover:underline"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Key Not Set
                    </Link>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">MySQL DB</span>
                  <span
                    className={`font-semibold ${
                      settings?.databaseStatus === 'CONNECTED'
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {settings?.databaseStatus || 'UNKNOWN'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Grid: Recent Analyses & Top Technical Skills */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="glass-card p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="text-base font-bold text-white">Recent Analysis History</h3>
                  <p className="text-xs text-slate-400">
                    Click any report to view detailed insights and suggestions
                  </p>
                </div>
                <Link
                  to="/history"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-indigo-200"
                >
                  <span>View All</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {!stats?.recentAnalyses || stats.recentAnalyses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-700/80 bg-navy-950/60 p-8 text-center">
                  <FileCheck2 className="mx-auto h-9 w-9 text-slate-500" />
                  <p className="mt-3 text-sm font-medium text-slate-300">
                    No resumes have been analyzed yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Upload your first PDF resume to see scores, detected skills, and AI suggestions.
                  </p>
                  <Link to="/analyze" className="btn-primary mt-4 text-xs">
                    Upload & Analyze Resume
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {stats.recentAnalyses.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(`/report/${item.id}`)}
                      className="w-full text-left rounded-xl border border-slate-800/80 bg-navy-950/70 p-4 transition-all hover:border-indigo-500/40 hover:bg-navy-850"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-white">
                              {item.filename}
                            </span>
                            {item.targetRole && (
                              <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                                {item.targetRole}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{formatDate(item.createdAt)}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="block text-sm font-bold text-indigo-300">
                              {item.resumeScore}/100
                            </span>
                            <span className="block text-[11px] text-slate-400">Resume Score</span>
                          </div>
                          {item.matchPercentage != null && (
                            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-center">
                              <span className="block text-xs font-bold text-emerald-300">
                                {item.matchPercentage}%
                              </span>
                              <span className="block text-[10px] text-emerald-200/70">JD Match</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {item.technicalSkills?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {item.technicalSkills.slice(0, 5).map((skill) => (
                            <SkillBadge key={skill} label={skill} variant="technical" />
                          ))}
                          {item.technicalSkills.length > 5 && (
                            <SkillBadge
                              label={`+${item.technicalSkills.length - 5} more`}
                              variant="neutral"
                            />
                          )}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Top Technical Skills Distribution */}
            <div className="glass-card p-6">
              <h3 className="text-base font-bold text-white">Top Detected Skills</h3>
              <p className="mt-1 text-xs text-slate-400">
                Most frequent technical skills across analyzed resumes
              </p>

              {!stats?.topTechnicalSkills || stats.topTechnicalSkills.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-800 bg-navy-950/50 p-6 text-center text-xs text-slate-400">
                  Skill frequency chart will populate once resumes are analyzed.
                </div>
              ) : (
                <div className="mt-5 space-y-3.5">
                  {stats.topTechnicalSkills.map((item) => {
                    const maxCount = Math.max(
                      ...stats.topTechnicalSkills.map((s) => s.count),
                      1
                    );
                    const pct = Math.round((item.count / maxCount) * 100);
                    return (
                      <div key={item.skill} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-200">{item.skill}</span>
                          <span className="font-mono text-slate-400">
                            {item.count} {item.count === 1 ? 'resume' : 'resumes'}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-navy-950">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
