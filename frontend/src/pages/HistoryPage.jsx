import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Trash2,
  ExternalLink,
  Target,
  FileText,
  Clock,
  PlusCircle,
} from 'lucide-react';
import Layout from '../components/Layout';
import SkillBadge from '../components/SkillBadge';
import ErrorAlert from '../components/ErrorAlert';
import LoadingOverlay from '../components/LoadingOverlay';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import { ProgressBar } from '../components/MatchChart';
import { resumeService } from '../services/resumeService';
import { extractErrorMessage } from '../services/api';

export default function HistoryPage() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await resumeService.getHistory();
      setItems(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch analysis history from MySQL.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (!q) return true;
      const inName = item.filename?.toLowerCase().includes(q);
      const inRole = item.targetRole?.toLowerCase().includes(q);
      const inJob = item.jobTitle?.toLowerCase().includes(q);
      const inSkills = item.technicalSkills?.some((s) => s.toLowerCase().includes(q));
      return inName || inRole || inJob || inSkills;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'score') return (b.resumeScore || 0) - (a.resumeScore || 0);
      if (sortBy === 'match') return (b.matchPercentage ?? -1) - (a.matchPercentage ?? -1);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [items, query, sortBy]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await resumeService.deleteAnalysis(deleteTarget.id);
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setToast(`Deleted "${deleteTarget.filename}" from history.`);
      setTimeout(() => setToast(''), 3000);
      setDeleteTarget(null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete record.'));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Layout
      title="Analysis History"
      subtitle="Open saved MySQL resume evaluation reports or remove outdated entries"
    >
      <Toast message={toast} onClose={() => setToast('')} />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Saved Report"
        message={`Delete "${deleteTarget?.filename}" (#${deleteTarget?.id}) permanently from the MySQL database?`}
        confirmLabel="Delete Record"
        isProcessing={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="space-y-6">
        <ErrorAlert message={error} onDismiss={() => setError('')} />

        {/* Search and Sort Controls */}
        <div className="glass-card p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by filename, role, or skill (e.g. Spring Boot)..."
              className="input-field pl-10"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field w-auto"
              aria-label="Sort history records"
            >
              <option value="newest">Newest First</option>
              <option value="score">Highest Resume Score</option>
              <option value="match">Highest JD Match %</option>
            </select>
            <span className="text-xs text-slate-400 whitespace-nowrap">
              {filteredItems.length} {filteredItems.length === 1 ? 'record' : 'records'}
            </span>
          </div>
        </div>

        {loading ? (
          <LoadingOverlay
            title="Loading Saved Analyses"
            subtitle="Querying ResumeAnalysis records from MySQL..."
          />
        ) : filteredItems.length === 0 ? (
          <div className="glass-card p-10 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-500" />
            <h3 className="mt-3 text-base font-semibold text-white">
              {items.length === 0 ? 'No Analysis Records Yet' : 'No Matching Results'}
            </h3>
            <p className="mt-1.5 text-xs text-slate-400">
              {items.length === 0
                ? 'Upload and analyze a PDF resume to store your first report in MySQL.'
                : 'Try adjusting your search query.'}
            </p>
            {items.length === 0 && (
              <Link to="/analyze" className="btn-primary mt-5 text-xs">
                <PlusCircle className="h-4 w-4" />
                <span>Analyze First Resume</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="glass-card-hover p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs text-indigo-400">#{item.id}</span>
                    <button
                      type="button"
                      onClick={() => navigate(`/report/${item.id}`)}
                      className="text-left text-base font-bold text-white hover:text-indigo-300 transition-colors truncate"
                    >
                      {item.filename}
                    </button>
                    {item.targetRole && (
                      <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                        {item.targetRole}
                      </span>
                    )}
                    {item.jobTitle && (
                      <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[11px] font-medium text-violet-300">
                        JD: {item.jobTitle}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatDate(item.createdAt)}</span>
                  </div>

                  {item.technicalSkills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.technicalSkills.slice(0, 6).map((skill) => (
                        <SkillBadge key={skill} label={skill} variant="technical" />
                      ))}
                      {item.technicalSkills.length > 6 && (
                        <SkillBadge
                          label={`+${item.technicalSkills.length - 6}`}
                          variant="neutral"
                        />
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 lg:shrink-0">
                  <div className="w-36">
                    <ProgressBar
                      value={item.resumeScore}
                      label="Resume Score"
                      colorClass="from-indigo-500 to-violet-500"
                    />
                  </div>

                  <div className="w-24 text-center rounded-xl border border-slate-800 bg-navy-950/70 px-3 py-2">
                    <span className="block text-sm font-bold text-white">
                      {item.matchPercentage != null ? `${item.matchPercentage}%` : '—'}
                    </span>
                    <span className="block text-[10px] text-slate-400">JD Match</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link to={`/report/${item.id}`} className="btn-primary px-3.5 py-2 text-xs">
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open</span>
                    </Link>
                    <Link
                      to={`/match?analysisId=${item.id}`}
                      className="btn-secondary px-3 py-2 text-xs"
                      title="Match with Job Description"
                    >
                      <Target className="h-3.5 w-3.5 text-violet-400" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="btn-secondary px-3 py-2 text-xs text-rose-300 hover:border-rose-500/40"
                      aria-label={`Delete ${item.filename}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
