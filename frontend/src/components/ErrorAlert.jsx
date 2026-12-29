import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ErrorAlert({ message, onDismiss, showSettingsLink = false }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
        <div className="space-y-1.5">
          <p className="font-medium leading-relaxed">{message}</p>
          {showSettingsLink && (
            <Link
              to="/settings"
              className="inline-block text-xs font-semibold text-indigo-300 underline hover:text-indigo-200"
            >
              Check Backend & Gemini API Settings →
            </Link>
          )}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-lg p-1 text-rose-300 hover:bg-rose-500/20 hover:text-white"
          aria-label="Dismiss error"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
