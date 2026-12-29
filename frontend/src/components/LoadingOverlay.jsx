import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

export default function LoadingOverlay({ title = 'Processing...', subtitle }) {
  return (
    <div className="glass-card flex flex-col items-center justify-center p-10 text-center">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/15 border border-indigo-500/30">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        <Sparkles className="absolute -right-1.5 -top-1.5 h-5 w-5 text-violet-400 animate-pulse" />
      </div>
      <h3 className="mt-5 text-base font-semibold text-white">{title}</h3>
      {subtitle && (
        <p className="mt-1.5 max-w-md text-sm text-slate-400 leading-relaxed">{subtitle}</p>
      )}
    </div>
  );
}
