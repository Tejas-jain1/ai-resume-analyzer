import React from 'react';

export function ProgressBar({ value = 0, label, colorClass = 'from-indigo-500 to-violet-500' }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-300">{label}</span>
          <span className="font-semibold text-white">{clamped}%</span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-navy-950 border border-slate-800">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${colorClass} transition-all duration-500`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export default function MatchChart({ matchPercentage = 0, matchingCount = 0, missingCount = 0 }) {
  const totalSkills = matchingCount + missingCount;
  const matchedRatio = totalSkills > 0 ? Math.round((matchingCount / totalSkills) * 100) : 0;

  return (
    <div className="space-y-4">
      <ProgressBar
        value={matchPercentage}
        label="Indicative Overall Match"
        colorClass={
          matchPercentage >= 75
            ? 'from-emerald-500 to-teal-400'
            : matchPercentage >= 50
              ? 'from-indigo-500 to-violet-500'
              : 'from-amber-500 to-orange-500'
        }
      />

      <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-300">JD Skill Coverage</span>
          <span className="text-slate-400">
            {matchingCount} matched · {missingCount} missing
          </span>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
          {totalSkills > 0 ? (
            <>
              <div
                className="bg-emerald-500 transition-all duration-500"
                style={{ width: `${matchedRatio}%` }}
                title={`Matched: ${matchingCount}`}
              />
              <div
                className="bg-amber-500/80 transition-all duration-500"
                style={{ width: `${100 - matchedRatio}%` }}
                title={`Missing: ${missingCount}`}
              />
            </>
          ) : (
            <div className="w-full bg-slate-700" />
          )}
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Matched ({matchedRatio}%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500/80" />
            Gap ({totalSkills > 0 ? 100 - matchedRatio : 0}%)
          </span>
        </div>
      </div>
    </div>
  );
}
