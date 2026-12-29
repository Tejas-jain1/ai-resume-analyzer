import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Lightbulb,
  Target,
  Trash2,
  Copy,
  Sparkles,
  GraduationCap,
  Briefcase,
  PenTool,
  ShieldAlert,
  Clock,
} from 'lucide-react';
import Layout from '../components/Layout';
import ScoreGauge from '../components/ScoreGauge';
import SkillBadge from '../components/SkillBadge';
import MatchChart, { ProgressBar } from '../components/MatchChart';
import ErrorAlert from '../components/ErrorAlert';
import LoadingOverlay from '../components/LoadingOverlay';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { resumeService } from '../services/resumeService';
import { extractErrorMessage } from '../services/api';

export default function AnalysisReportPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchReport() {
      setLoading(true);
      setError('');
      try {
        const data = await resumeService.getAnalysisById(id);
        if (active) setReport(data);
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Could not load resume analysis report.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchReport();
    return () => {
      active = false;
    };
  }, [id]);

  const handleCopy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast(`${label} copied to clipboard.`);
      setTimeout(() => setToast(''), 3000);
    } catch {
      setToast('Clipboard copy failed.');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await resumeService.deleteAnalysis(id);
      navigate('/history');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete analysis record.'));
      setShowDeleteModal(false);
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  };

  return (
    <Layout
      title="Resume Analysis Report"
      subtitle={report ? `${report.filename} · Report #${report.id}` : 'Detailed Gemini AI evaluation'}
      actions={
        report && (
          <div className="flex items-center gap-2">
            <Link to={`/match?analysisId=${report.id}`} className="btn-secondary text-xs">
              <Target className="h-4 w-4 text-violet-400" />
              <span className="hidden md:inline">
                {report.matchPercentage != null ? 'Re-match JD' : 'Match JD'}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="btn-secondary text-xs text-rose-300 hover:border-rose-500/40"
              aria-label="Delete report"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )
      }
    >
      <Toast message={toast} onClose={() => setToast('')} />

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Analysis Report"
        message={`Are you sure you want to permanently remove "${report?.filename}" from MySQL history?`}
        confirmLabel="Delete Report"
        isProcessing={deleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      {loading ? (
        <LoadingOverlay
          title="Loading Analysis Report"
          subtitle="Retrieving structured insights from MySQL..."
        />
      ) : error ? (
        <div className="space-y-4">
          <ErrorAlert message={error} />
          <Link to="/history" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to History</span>
          </Link>
        </div>
      ) : (
        report && (
          <div className="space-y-6">
            {/* Indicative Assessment Notice */}
            <div className="flex items-start gap-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-xs text-indigo-200">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
              <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                <span>
                  <strong className="text-white">Indicative AI Assessment:</strong>{' '}
                  {report.indicativeDisclaimer}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-indigo-300">
                  <Clock className="h-3 w-3" />
                  {formatDate(report.createdAt)} · Model: {report.aiModelUsed || 'Gemini'}
                </span>
              </div>
            </div>

            {/* Score Card & Executive Overview */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="glass-card flex flex-col items-center justify-center p-6">
                <ScoreGauge
                  score={report.resumeScore}
                  label="Overall Resume Quality"
                  sublabel="Indicative AI Assessment"
                />
                <div className="mt-5 w-full space-y-2 border-t border-slate-800 pt-4">
                  <ProgressBar
                    value={report.resumeScore}
                    label="Quality Index"
                    colorClass="from-indigo-500 via-violet-500 to-sky-400"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 pt-1">
                    <span>Extracted Length</span>
                    <span className="font-mono">{report.characterCount} chars</span>
                  </div>
                  {report.targetRole && (
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Target Role</span>
                      <span className="text-indigo-300 font-medium">{report.targetRole}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="glass-card p-6 lg:col-span-2 space-y-5">
                <div>
                  <h2 className="text-base font-bold text-white">Professional Summary Evaluation</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {report.professionalSummary}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 border-t border-slate-800 pt-4">
                  <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Briefcase className="h-4 w-4 text-indigo-400" />
                      <span>Experience Analysis</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {report.experienceAnalysis}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <GraduationCap className="h-4 w-4 text-sky-400" />
                      <span>Education Details</span>
                    </div>
                    {report.educationDetails?.length > 0 ? (
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                        {report.educationDetails.map((edu, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                            <span>{edu}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-slate-400">
                        No structured education entries detected.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Skills Section */}
            <div className="glass-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-white">Detected Skills</h2>
                <span className="text-xs text-slate-400">
                  {report.technicalSkills?.length || 0} technical · {report.softSkills?.length || 0} soft
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                    Technical Skills
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {report.technicalSkills?.length > 0 ? (
                      report.technicalSkills.map((skill) => (
                        <SkillBadge key={skill} label={skill} variant="technical" />
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">None detected</span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    Soft Skills
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {report.softSkills?.length > 0 ? (
                      report.softSkills.map((skill) => (
                        <SkillBadge key={skill} label={skill} variant="soft" />
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">None explicitly evidenced</span>
                    )}
                  </div>
                </div>
              </div>

              {report.skillHighlightTips?.length > 0 && (
                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    How to Highlight Technical Skills Better
                  </h3>
                  <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {report.skillHighlightTips.map((tip, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl border border-slate-800 bg-navy-950/60 p-3 text-xs text-slate-300"
                      >
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Strengths, Weaknesses, Missing Info */}
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="glass-card p-6 border-emerald-500/20">
                <div className="flex items-center gap-2 text-emerald-400">
                  <CheckCircle2 className="h-5 w-5" />
                  <h3 className="text-base font-bold text-white">Strengths</h3>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  {report.strengths?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card p-6 border-amber-500/20">
                <div className="flex items-center gap-2 text-amber-400">
                  <AlertTriangle className="h-5 w-5" />
                  <h3 className="text-base font-bold text-white">Weaknesses</h3>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  {report.weaknesses?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card p-6 border-rose-500/20">
                <div className="flex items-center gap-2 text-rose-400">
                  <HelpCircle className="h-5 w-5" />
                  <h3 className="text-base font-bold text-white">Missing Information</h3>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                  {report.missingInformation?.length > 0 ? (
                    report.missingInformation.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                        <span>{item}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-xs text-slate-400">No major missing sections flagged.</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Improvement Suggestions & Truthful Rewrites */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="glass-card p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-violet-400" />
                  <h2 className="text-base font-bold text-white">Actionable Suggestions</h2>
                </div>
                <ul className="space-y-2.5">
                  {report.suggestions?.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-xl border border-slate-800 bg-navy-950/60 p-3.5 text-xs leading-relaxed text-slate-300"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-500/20 font-mono text-[11px] font-bold text-violet-300">
                        {idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {report.writingTips?.length > 0 && (
                  <div className="border-t border-slate-800 pt-4">
                    <div className="flex items-center gap-2 mb-3">
                      <PenTool className="h-4 w-4 text-sky-400" />
                      <h3 className="text-sm font-semibold text-white">Resume Writing Tips</h3>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {report.writingTips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="glass-card p-6 space-y-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-white">
                      Suggested Professional Summary
                    </h2>
                    {report.improvedSummary && (
                      <button
                        type="button"
                        onClick={() => handleCopy(report.improvedSummary, 'Summary draft')}
                        className="btn-secondary px-2.5 py-1.5 text-xs"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Rewritten strictly from existing facts in your resume without inventing claims.
                  </p>
                  <div className="mt-3 rounded-xl border border-indigo-500/25 bg-navy-950/80 p-4 text-xs leading-relaxed text-slate-200">
                    {report.improvedSummary || 'No summary rewrite generated.'}
                  </div>
                </div>

                {report.improvedProjects?.length > 0 && (
                  <div className="border-t border-slate-800 pt-4 space-y-3">
                    <h3 className="text-sm font-bold text-white">
                      Improved Project Descriptions
                    </h3>
                    {report.improvedProjects.map((proj, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-800 bg-navy-950/70 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-indigo-300">
                            {proj.projectTitle}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(proj.improvedDescription, `${proj.projectTitle} draft`)
                            }
                            className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
                          >
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </button>
                        </div>
                        {proj.currentFocus && (
                          <p className="text-[11px] text-slate-400">
                            <strong className="text-slate-300">Current focus:</strong>{' '}
                            {proj.currentFocus}
                          </p>
                        )}
                        <p className="text-xs leading-relaxed text-slate-200">
                          {proj.improvedDescription}
                        </p>
                        {proj.rationale && (
                          <p className="text-[11px] text-emerald-300/80">
                            Why this helps: {proj.rationale}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Job Description Match Results Section */}
            <div className="glass-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2.5">
                  <Target className="h-5 w-5 text-violet-400" />
                  <div>
                    <h2 className="text-base font-bold text-white">Job Description Match Results</h2>
                    <p className="text-xs text-slate-400">
                      {report.jobTitle
                        ? `Matched against: ${report.jobTitle}`
                        : 'Compare this resume against any target job posting'}
                    </p>
                  </div>
                </div>
                <Link to={`/match?analysisId=${report.id}`} className="btn-primary text-xs">
                  <Target className="h-4 w-4" />
                  <span>
                    {report.matchPercentage != null ? 'Match Another JD' : 'Run Job Match'}
                  </span>
                </Link>
              </div>

              {report.matchPercentage == null ? (
                <div className="rounded-xl border border-dashed border-slate-700/80 bg-navy-950/60 p-6 text-center">
                  <p className="text-sm text-slate-300">
                    No job description has been matched against this resume yet.
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Click &ldquo;Run Job Match&rdquo; to compare your skills against a target role and
                    save the match percentage to this report.
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-5 flex flex-col justify-between space-y-5">
                    <ScoreGauge
                      score={report.matchPercentage}
                      label="Job Match Alignment"
                      sublabel="Indicative Skill Fit"
                      size={132}
                    />
                    <MatchChart
                      matchPercentage={report.matchPercentage}
                      matchingCount={report.matchingSkills?.length || 0}
                      missingCount={report.missingSkills?.length || 0}
                    />
                  </div>

                  <div className="lg:col-span-2 space-y-4">
                    {report.matchSummary && (
                      <p className="text-sm leading-relaxed text-slate-300">
                        {report.matchSummary}
                      </p>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-emerald-500/20 bg-navy-950/60 p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                          Matching Skills ({report.matchingSkills?.length || 0})
                        </h4>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {report.matchingSkills?.length > 0 ? (
                            report.matchingSkills.map((s) => (
                              <SkillBadge key={s} label={s} variant="matching" />
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">None identified</span>
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl border border-amber-500/20 bg-navy-950/60 p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                          Missing Skills ({report.missingSkills?.length || 0})
                        </h4>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {report.missingSkills?.length > 0 ? (
                            report.missingSkills.map((s) => (
                              <SkillBadge key={s} label={s} variant="missing" />
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">No missing core skills</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {report.matchSuggestions?.length > 0 && (
                      <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-4">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-indigo-300 mb-2">
                          Tailored Relevance Suggestions
                        </h4>
                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {report.matchSuggestions.map((s, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                              <span>{s}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      )}
    </Layout>
  );
}
