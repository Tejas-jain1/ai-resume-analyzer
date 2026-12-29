import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Target,
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Database,
} from 'lucide-react';
import Layout from '../components/Layout';
import ScoreGauge from '../components/ScoreGauge';
import MatchChart from '../components/MatchChart';
import SkillBadge from '../components/SkillBadge';
import ErrorAlert from '../components/ErrorAlert';
import LoadingOverlay from '../components/LoadingOverlay';
import { resumeService } from '../services/resumeService';
import { extractErrorMessage } from '../services/api';

export default function JobMatchPage() {
  const [searchParams] = useSearchParams();
  const initialAnalysisId = searchParams.get('analysisId') || '';
  const fileInputRef = useRef(null);

  const [sourceMode, setSourceMode] = useState(initialAnalysisId ? 'saved' : 'saved');
  const [historyList, setHistoryList] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState(initialAnalysisId);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedResume, setUploadedResume] = useState(null);

  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [matching, setMatching] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      setLoadingHistory(true);
      try {
        const list = await resumeService.getHistory();
        if (!active) return;
        setHistoryList(list);
        if (initialAnalysisId) {
          setSelectedAnalysisId(initialAnalysisId);
          setSourceMode('saved');
        } else if (list.length > 0) {
          setSelectedAnalysisId(String(list[0].id));
        } else {
          setSourceMode('upload');
        }
      } catch (err) {
        if (active) setError(extractErrorMessage(err, 'Failed to load saved resume list.'));
      } finally {
        if (active) setLoadingHistory(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, [initialAnalysisId]);

  const handleFileChange = async (file) => {
    if (!file) return;
    setError('');
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Invalid file type. Only PDF (.pdf) files are supported.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds the 5 MB upload limit.');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadedResume(null);
    try {
      const data = await resumeService.uploadPdf(file, (pct) => setUploadProgress(pct));
      setUploadProgress(100);
      setUploadedResume(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to extract text from PDF.'));
    } finally {
      setUploading(false);
    }
  };

  const handleMatchSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (sourceMode === 'saved' && !selectedAnalysisId) {
      setError('Please select a saved resume from history or upload a new PDF.');
      return;
    }
    if (sourceMode === 'upload' && !uploadedResume?.extractedText) {
      setError('Please upload a PDF resume first.');
      return;
    }
    if (jobDescription.trim().length < 20) {
      setError('Please paste a job description of at least 20 characters.');
      return;
    }

    setMatching(true);
    setMatchResult(null);

    try {
      const payload =
        sourceMode === 'saved'
          ? {
              analysisId: Number(selectedAnalysisId),
              jobTitle: jobTitle.trim() || null,
              jobDescription: jobDescription.trim(),
            }
          : {
              filename: uploadedResume.filename,
              resumeText: uploadedResume.extractedText,
              jobTitle: jobTitle.trim() || null,
              jobDescription: jobDescription.trim(),
            };

      const data = await resumeService.matchJobDescription(payload);
      setMatchResult(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to evaluate job description match.'));
    } finally {
      setMatching(false);
    }
  };

  return (
    <Layout
      title="Job Description Matching"
      subtitle="Compare resume skills and experience against target job requirements"
    >
      <div className="space-y-6">
        <ErrorAlert
          message={error}
          onDismiss={() => setError('')}
          showSettingsLink={error.toLowerCase().includes('gemini') || error.toLowerCase().includes('api key')}
        />

        <form onSubmit={handleMatchSubmit} className="grid gap-6 lg:grid-cols-2">
          {/* Left: Resume Source Selection */}
          <div className="glass-card p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">1. Select Resume</h2>
              <div className="inline-flex rounded-xl border border-slate-800 bg-navy-950 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setSourceMode('saved')}
                  className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                    sourceMode === 'saved'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Saved History
                </button>
                <button
                  type="button"
                  onClick={() => setSourceMode('upload')}
                  className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                    sourceMode === 'upload'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Upload PDF
                </button>
              </div>
            </div>

            {sourceMode === 'saved' ? (
              <div className="space-y-3">
                <label htmlFor="savedResume" className="block text-xs font-medium text-slate-300">
                  Choose an Analyzed Resume from MySQL
                </label>
                {loadingHistory ? (
                  <p className="text-xs text-slate-400">Loading saved resumes...</p>
                ) : historyList.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-700 bg-navy-950/60 p-5 text-center text-xs text-slate-400">
                    No saved resume analyses found yet. Switch to &ldquo;Upload PDF&rdquo; or{' '}
                    <Link to="/analyze" className="text-indigo-300 underline">
                      analyze a resume first
                    </Link>
                    .
                  </div>
                ) : (
                  <>
                    <select
                      id="savedResume"
                      value={selectedAnalysisId}
                      onChange={(e) => setSelectedAnalysisId(e.target.value)}
                      className="input-field"
                    >
                      {historyList.map((item) => (
                        <option key={item.id} value={item.id}>
                          #{item.id} — {item.filename} (Score: {item.resumeScore}/100)
                        </option>
                      ))}
                    </select>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Database className="h-3.5 w-3.5 text-indigo-400" />
                      <span>
                        Matching a saved resume automatically saves the updated match % to MySQL.
                      </span>
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                />
                <div
                  onClick={() => !uploading && fileInputRef.current?.click()}
                  className="cursor-pointer rounded-xl border-2 border-dashed border-slate-700/80 bg-navy-950/60 p-6 text-center hover:border-indigo-500/50"
                >
                  <UploadCloud className="mx-auto h-8 w-8 text-indigo-400" />
                  <p className="mt-2 text-sm font-semibold text-white">
                    {uploading ? `Uploading... ${uploadProgress}%` : 'Click to upload a PDF resume'}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">Max 5 MB · Extracted via Apache PDFBox</p>
                </div>

                {uploadedResume && (
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                    <FileText className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span className="font-semibold truncate">{uploadedResume.filename}</span>
                    <span className="ml-auto shrink-0 text-emerald-300/80">
                      {uploadedResume.wordCount} words
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Job Description Input */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-base font-bold text-white">2. Paste Job Description</h2>

            <div>
              <label htmlFor="matchJobTitle" className="block text-xs font-medium text-slate-300">
                Job Title (Optional)
              </label>
              <input
                id="matchJobTitle"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g., Full Stack Java Engineer"
                maxLength={200}
                className="input-field mt-1.5"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="matchJdText" className="block text-xs font-medium text-slate-300">
                  Job Description *
                </label>
                <span className="font-mono text-[11px] text-slate-400">
                  {jobDescription.trim().length} chars
                </span>
              </div>
              <textarea
                id="matchJdText"
                rows={7}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste required skills, tech stack, responsibilities, and qualifications from the job posting..."
                className="input-field mt-1.5"
                required
              />
            </div>

            <button
              type="submit"
              disabled={matching || uploading}
              className="btn-primary w-full py-3"
            >
              <Target className="h-4 w-4" />
              <span>{matching ? 'Matching with Gemini AI...' : 'Compare Resume & Job Description'}</span>
            </button>
          </div>
        </form>

        {matching && (
          <LoadingOverlay
            title="Evaluating Job Alignment with Google Gemini AI..."
            subtitle="Identifying matching skills, missing requirements, and truthful tailoring tips."
          />
        )}

        {matchResult && !matching && (
          <div className="glass-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-violet-400" />
                  <h2 className="text-lg font-bold text-white">
                    Match Results: {matchResult.filename}
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {matchResult.jobTitle ? `Target Role: ${matchResult.jobTitle} · ` : ''}
                  {matchResult.indicativeDisclaimer}
                </p>
              </div>

              {matchResult.analysisId && (
                <Link to={`/report/${matchResult.analysisId}`} className="btn-secondary text-xs">
                  <span>Open Saved Report #{matchResult.analysisId}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-6 flex flex-col justify-between space-y-6">
                <ScoreGauge
                  score={matchResult.matchPercentage}
                  label="Indicative Match Percentage"
                  sublabel={`Model: ${matchResult.aiModelUsed}`}
                />
                <MatchChart
                  matchPercentage={matchResult.matchPercentage}
                  matchingCount={matchResult.matchingSkills?.length || 0}
                  missingCount={matchResult.missingSkills?.length || 0}
                />
              </div>

              <div className="lg:col-span-2 space-y-5">
                <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                    Alignment Summary
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">
                    {matchResult.matchSummary}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-500/25 bg-navy-950/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Matching Skills ({matchResult.matchingSkills?.length || 0})</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {matchResult.matchingSkills?.length > 0 ? (
                        matchResult.matchingSkills.map((skill) => (
                          <SkillBadge key={skill} label={skill} variant="matching" />
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">No direct matches detected</span>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-amber-500/25 bg-navy-950/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Missing / Unclear Skills ({matchResult.missingSkills?.length || 0})</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {matchResult.missingSkills?.length > 0 ? (
                        matchResult.missingSkills.map((skill) => (
                          <SkillBadge key={skill} label={skill} variant="missing" />
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">No major gaps flagged</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-violet-300 mb-3">
                    Suggestions to Improve Relevance
                  </h3>
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                    {matchResult.matchSuggestions?.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-violet-500/20 font-mono text-[11px] font-bold text-violet-300">
                          {idx + 1}
                        </span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
