import React from 'react';

export default function ScoreGauge({
  score = 0,
  label = 'Resume Score',
  sublabel = 'Indicative AI Rating',
  size = 148,
}) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const colorInfo =
    clamped >= 75
      ? { stroke: '#10b981', text: 'text-emerald-400', badge: 'Strong Alignment' }
      : clamped >= 50
        ? { stroke: '#818cf8', text: 'text-indigo-300', badge: 'Moderate / Improvable' }
        : { stroke: '#f59e0b', text: 'text-amber-400', badge: 'Needs Improvement' };

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg className="-rotate-90 transform" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colorInfo.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`text-3xl font-extrabold tracking-tight ${colorInfo.text}`}>
            {clamped}
          </span>
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            / 100
          </span>
        </div>
      </div>

      <p className="mt-3 text-sm font-semibold text-white">{label}</p>
      <p className="mt-0.5 text-xs text-slate-400">{sublabel}</p>
      <span className="mt-2 inline-flex items-center rounded-full border border-slate-700/80 bg-navy-950/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
        {colorInfo.badge}
      </span>
    </div>
  );
}
