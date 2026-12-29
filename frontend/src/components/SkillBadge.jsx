import React from 'react';

const VARIANTS = {
  technical: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-200',
  soft: 'border-sky-500/30 bg-sky-500/10 text-sky-200',
  matching: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
  missing: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
  neutral: 'border-slate-700/80 bg-slate-800/70 text-slate-300',
};

export default function SkillBadge({ label, variant = 'technical' }) {
  const styles = VARIANTS[variant] || VARIANTS.technical;
  return (
    <span
      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${styles}`}
    >
      {label}
    </span>
  );
}
