import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Database,
  KeyRound,
  RefreshCw,
  Save,
  HardDrive,
} from 'lucide-react';
import Layout from '../components/Layout';
import ErrorAlert from '../components/ErrorAlert';
import LoadingOverlay from '../components/LoadingOverlay';
import Toast from '../components/Toast';
import { settingsService } from '../services/settingsService';
import { extractErrorMessage } from '../services/api';

export default function SettingsPage() {
  const [status, setStatus] = useState(null);
  const [activeModel, setActiveModel] = useState('gemini-3.5-flash-lite');
  const [strictness, setStrictness] = useState('BALANCED');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadSettings = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await settingsService.getSettings();
      setStatus(data);
      setActiveModel(data.activeModel || 'gemini-3.5-flash-lite');
      setStrictness(data.evaluationStrictness || 'BALANCED');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to read backend configuration status.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const updated = await settingsService.updateSettings({
        activeModel,
        evaluationStrictness: strictness,
      });
      setStatus(updated);
      setToast('AI preferences updated on the Spring Boot backend.');
      setTimeout(() => setToast(''), 3000);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update settings.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout
      title="Settings & System Status"
      subtitle="Verify MySQL & Gemini API readiness and configure evaluation preferences"
      actions={
        <button type="button" onClick={loadSettings} className="btn-secondary text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      }
    >
      <Toast message={toast} onClose={() => setToast('')} />

      {loading ? (
        <LoadingOverlay
          title="Checking Backend Connectivity"
          subtitle="Verifying MySQL connection and Gemini API configuration status..."
        />
      ) : (
        <div className="space-y-6">
          <ErrorAlert message={error} onDismiss={() => setError('')} />

          {/* Health Cards */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="glass-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Gemini API Key
                </span>
                <KeyRound className="h-4 w-4 text-indigo-400" />
              </div>
              <div className="mt-3 flex items-center gap-2">
                {status?.geminiConfigured ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <span className="text-base font-bold text-emerald-300">Configured</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-5 w-5 text-amber-400" />
                    <span className="text-base font-bold text-amber-300">Not Configured</span>
                  </>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Stored strictly in backend environment variables (<code className="text-slate-300">GEMINI_API_KEY</code>).
              </p>
            </div>

            <div className="glass-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  MySQL Database
                </span>
                <Database className="h-4 w-4 text-sky-400" />
              </div>
              <div className="mt-3 flex items-center gap-2">
                {status?.databaseStatus === 'CONNECTED' ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <span className="text-base font-bold text-emerald-300">Connected</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-5 w-5 text-rose-400" />
                    <span className="text-base font-bold text-rose-300">
                      {status?.databaseStatus || 'Disconnected'}
                    </span>
                  </>
                )}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Schema: <code className="text-slate-300">{status?.databaseName || 'ai_resume_analyzer'}</code>
              </p>
            </div>

            <div className="glass-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  PDF Upload Limit
                </span>
                <HardDrive className="h-4 w-4 text-violet-400" />
              </div>
              <p className="mt-3 text-base font-bold text-white">
                {status?.maxUploadSizeMb ?? 5} MB Max
              </p>
              <p className="mt-2 text-xs text-slate-400">
                In-memory extraction via Apache PDFBox 3.0 without disk persistence.
              </p>
            </div>
          </div>

          {/* Setup Guide if Key Missing */}
          {status && !status.geminiConfigured && (
            <div className="glass-card border-amber-500/30 bg-amber-500/5 p-6 space-y-3">
              <h3 className="text-sm font-bold text-amber-300">
                How to Configure Your Google Gemini API Key
              </h3>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-300 leading-relaxed">
                <li>Create an API key in Google AI Studio.</li>
                <li>
                  Copy <code className="text-indigo-300">.env.example</code> to{' '}
                  <code className="text-indigo-300">.env</code> in the project root (or set{' '}
                  <code className="text-indigo-300">GEMINI_API_KEY</code> in your OS environment).
                </li>
                <li>
                  Set <code className="text-emerald-300">GEMINI_API_KEY=your_actual_key</code> and
                  restart the Spring Boot backend.
                </li>
              </ol>
            </div>
          )}

          {/* Runtime Preferences Form */}
          <form onSubmit={handleSave} className="glass-card p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-base font-bold text-white">AI Evaluation Preferences</h2>
              <p className="mt-1 text-xs text-slate-400">
                Choose the backend Gemini model and strictness profile for upcoming analyses.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="geminiModel" className="block text-xs font-medium text-slate-300">
                  Gemini Model
                </label>
                <select
                  id="geminiModel"
                  value={activeModel}
                  onChange={(e) => setActiveModel(e.target.value)}
                  className="input-field mt-1.5"
                >
                  {(status?.availableModels || ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-latest', 'gemini-pro-latest']).map(
                    (model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label htmlFor="strictness" className="block text-xs font-medium text-slate-300">
                  Evaluation Strictness
                </label>
                <select
                  id="strictness"
                  value={strictness}
                  onChange={(e) => setStrictness(e.target.value)}
                  className="input-field mt-1.5"
                >
                  <option value="BALANCED">BALANCED — Standard technical review</option>
                  <option value="STRICT">STRICT — Competitive benchmark rubric</option>
                  <option value="CONSTRUCTIVE">CONSTRUCTIVE — Student & entry-level friendly</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-slate-800 pt-4">
              <p className="text-xs text-slate-400">{status?.indicativeDisclaimer}</p>
              <button type="submit" disabled={saving} className="btn-primary shrink-0">
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </Layout>
  );
}
