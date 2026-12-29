import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Trash2,
  Target,
  AlertCircle,
} from 'lucide-react';
import Layout from '../components/Layout';
import ErrorAlert from '../components/ErrorAlert';
import LoadingOverlay from '../components/LoadingOverlay';
import { resumeService } from '../services/resumeService';
import { extractErrorMessage } from '../services/api';

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function AnalyzeResumePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState(null);
  const [showFullText, setShowFullText] = useState(false);

  const [targetRole, setTargetRole] = useState('');
  const [includeJd, setIncludeJd] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleFileSelection = async (file) => {
    if (!file) return;
    setError('');

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Invalid file format. Please select a PDF (.pdf) resume file.');
      return;
    }

    if (file.size === 0) {
      setError('The selected PDF file is empty (0 bytes).');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError('File size exceeds the 5 MB limit. Please upload a smaller PDF.');
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadResult(null);

    try {
      const data = await resumeService.uploadPdf(file, (pct) => setUploadProgress(pct));
      setUploadProgress(100);
      setUploadResult(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to upload and extract text from the PDF.'));
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFileSelection(file);
    }
  };

  const handleResetFile = () => {
    setUploadResult(null);
    setUploadProgress(0);
    setShowFullText(false);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAnalyzeSubmit = async (e) => {
    e.preventDefault();
    if (!uploadResult?.extractedText) {
      setError('Please upload a valid PDF resume first.');
      return;
    }

    if (includeJd && jobDescription.trim().length < 20) {
      setError('Please paste a job description of at least 20 characters, or disable JD matching.');
      return;
    }

    setError('');
    setAnalyzing(true);

    try {
      const report = await resumeService.analyzeResume({
        filename: uploadResult.filename,
        extractedText: uploadResult.extractedText,
        targetRole: targetRole.trim() || null,
        jobTitle: includeJd ? jobTitle.trim() || null : null,
        jobDescription: includeJd ? jobDescription.trim() : null,
      });
      navigate(`/report/${report.id}`);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to analyze resume with Google Gemini AI.'));
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Layout
      title="Analyze Resume"
      subtitle="Upload a PDF resume for Apache PDFBox extraction and Google Gemini AI evaluation"
    >
      {analyzing ? (
        <LoadingOverlay
          title="Analyzing Resume with Google Gemini AI..."
          subtitle="Evaluating skills, strengths, weaknesses, and truthful rewrite recommendations, then saving your report to MySQL."
        />
      ) : (
        <form onSubmit={handleAnalyzeSubmit} className="space-y-6">
          <ErrorAlert
            message={error}
            onDismiss={() => setError('')}
            showSettingsLink={error.toLowerCase().includes('gemini') || error.toLowerCase().includes('api key')}
          />

          {/* Step 1: PDF Upload */}
          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  Step 1 · PDF Upload & Text Extraction
                </span>
                <h2 className="mt-1 text-lg font-bold text-white">Upload Resume (PDF)</h2>
              </div>
              <span className="rounded-lg border border-slate-700/80 bg-navy-950 px-3 py-1 text-xs text-slate-400">
                Max 5 MB · .pdf only
              </span>
            </div>

            {!uploadResult ? (
              <div
                onDragEnter={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                }}
                onDrop={handleDrop}
                onClick={() => !uploading && fileInputRef.current?.click()}
                className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
                  dragActive
                    ? 'border-indigo-400 bg-indigo-500/10'
                    : 'border-slate-700/80 bg-navy-950/60 hover:border-indigo-500/50 hover:bg-navy-950'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => handleFileSelection(e.target.files?.[0])}
                />

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/15 border border-indigo-500/30">
                  <UploadCloud className="h-7 w-7 text-indigo-400" />
                </div>

                <p className="mt-4 text-base font-semibold text-white">
                  {uploading
                    ? 'Uploading & extracting text with Apache PDFBox...'
                    : 'Drag and drop your PDF resume here, or click to browse'}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  Text is extracted securely in memory and never stored as a raw PDF file on the server.
                </p>

                {uploading && (
                  <div className="mx-auto mt-6 max-w-md space-y-2">
                    <div className="flex justify-between text-xs text-indigo-300">
                      <span>Upload progress</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {uploadResult.filename}
                        </span>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      </div>
                      <p className="mt-0.5 text-xs text-emerald-200/80">
                        {formatBytes(uploadResult.fileSizeBytes)} · {uploadResult.pageCount}{' '}
                        {uploadResult.pageCount === 1 ? 'page' : 'pages'} · {uploadResult.wordCount} words ·{' '}
                        {uploadResult.characterCount} characters extracted
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetFile}
                    className="btn-secondary text-xs text-rose-300 hover:border-rose-500/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Replace PDF</span>
                  </button>
                </div>

                {/* Extracted Text Preview */}
                <div className="rounded-xl border border-slate-800 bg-navy-950/80 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">
                      Extracted Text Preview (Apache PDFBox)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowFullText((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200"
                    >
                      <span>{showFullText ? 'Show Preview' : 'Show Full Text'}</span>
                      {showFullText ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <pre className="mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-300">
                    {showFullText ? uploadResult.extractedText : uploadResult.previewText}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Evaluation Context */}
          <div className="glass-card p-6 sm:p-8 space-y-5">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-indigo-400">
                Step 2 · Evaluation Context (Optional)
              </span>
              <h2 className="mt-1 text-lg font-bold text-white">Target Role & Job Alignment</h2>
            </div>

            <div>
              <label htmlFor="targetRole" className="block text-sm font-medium text-slate-200">
                Target Job Role (Optional)
              </label>
              <input
                id="targetRole"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Java Full-Stack Developer, Backend Engineer, Software Intern"
                maxLength={150}
                className="input-field mt-2"
              />
            </div>

            <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-4">
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Target className="h-5 w-5 text-violet-400" />
                  <div>
                    <span className="block text-sm font-semibold text-white">
                      Also Match Against a Job Description
                    </span>
                    <span className="block text-xs text-slate-400">
                      Include matching skills, skill gaps, and indicative match percentage in the saved report
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={includeJd}
                  onChange={(e) => setIncludeJd(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-navy-900 text-indigo-600 focus:ring-indigo-500"
                />
              </label>

              {includeJd && (
                <div className="mt-4 space-y-4 border-t border-slate-800 pt-4">
                  <div>
                    <label htmlFor="jobTitle" className="block text-xs font-medium text-slate-300">
                      Job Title (Optional)
                    </label>
                    <input
                      id="jobTitle"
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g., Junior Spring Boot Developer"
                      maxLength={200}
                      className="input-field mt-1.5"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="jobDescription"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Paste Job Description
                    </label>
                    <textarea
                      id="jobDescription"
                      rows={5}
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the job responsibilities, required technical skills, and qualifications..."
                      className="input-field mt-1.5"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <AlertCircle className="h-4 w-4 text-indigo-400 shrink-0" />
                <span>
                  Scores are indicative AI assessments. Suggestions never invent fake experience.
                </span>
              </p>

              <button
                type="submit"
                disabled={!uploadResult || uploading || analyzing}
                className="btn-primary px-7 py-3 text-sm"
              >
                <Sparkles className="h-4 w-4" />
                <span>Run AI Resume Analysis</span>
              </button>
            </div>
          </div>
        </form>
      )}
    </Layout>
  );
}
