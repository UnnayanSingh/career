'use client';
import React from 'react';

interface ATSScoreRingProps {
  score: number;
  resumeScore: number;
}

export default function ATSScoreRing({ score, resumeScore }: ATSScoreRingProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const atsOffset = circumference - (score / 100) * circumference;

  const atsColor = score >= 80 ? 'var(--positive)' : score >= 60 ? 'var(--warning)' : 'var(--negative)';
  const atsLabel = score >= 80 ? 'Passes most ATS filters' : score >= 60 ? 'Needs some improvement' : 'Likely filtered by ATS';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 130 130" className="w-full h-full -rotate-90">
          {/* Track */}
          <circle
            cx="65" cy="65" r={radius}
            fill="none"
            stroke="var(--muted)"
            strokeWidth="10"
          />
          {/* ATS fill */}
          <circle
            cx="65" cy="65" r={radius}
            fill="none"
            stroke={atsColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={atsOffset}
            style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }}
          />
          {/* Resume inner ring */}
          <circle
            cx="65" cy="65" r={36}
            fill="none"
            stroke="var(--muted)"
            strokeWidth="7"
          />
          <circle
            cx="65" cy="65" r={36}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 36}
            strokeDashoffset={2 * Math.PI * 36 - (resumeScore / 100) * 2 * Math.PI * 36}
            style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tabular-nums" style={{ color: atsColor }}>{score}</span>
          <span className="text-xs font-medium" style={{ color: 'var(--muted-foreground)' }}>ATS</span>
        </div>
      </div>
      <div className="flex items-center gap-4 mt-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: atsColor }} />
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>ATS {score}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--accent)' }} />
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Resume {resumeScore}</span>
        </div>
      </div>
      <p className="text-xs mt-2 text-center" style={{ color: 'var(--muted-foreground)' }}>
        {atsLabel}
      </p>
    </div>
  );
}