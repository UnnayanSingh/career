'use client';
import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const data = [
  { week: 'May 5', resumeScore: 52, atsScore: 48, careerReadiness: 38 },
  { week: 'May 12', resumeScore: 55, atsScore: 51, careerReadiness: 41 },
  { week: 'May 19', resumeScore: 58, atsScore: 54, careerReadiness: 43 },
  { week: 'May 26', resumeScore: 61, atsScore: 57, careerReadiness: 48 },
  { week: 'Jun 2', resumeScore: 65, atsScore: 62, careerReadiness: 52 },
  { week: 'Jun 9', resumeScore: 63, atsScore: 60, careerReadiness: 55 },
  { week: 'Jun 16', resumeScore: 72, atsScore: 67, careerReadiness: 59 },
  { week: 'Jun 23', resumeScore: 78, atsScore: 71, careerReadiness: 64 },
];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl px-4 py-3 shadow-xl border"
      style={{ background: 'var(--card)', borderColor: 'var(--border)', minWidth: '180px' }}
    >
      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--muted-foreground)' }}>{label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={`tooltip-entry-${i}`} className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
            <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{entry.name}</span>
          </div>
          <span className="text-xs font-bold tabular-nums" style={{ color: entry.color }}>{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function ScoreTrendChart() {
  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold">Score Trend</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>8-week performance history</p>
        </div>
        <div className="flex items-center gap-4">
          {[
            { key: 'chart-legend-resume', label: 'Resume', color: 'var(--positive)' },
            { key: 'chart-legend-ats', label: 'ATS', color: 'var(--accent)' },
            { key: 'chart-legend-career', label: 'Career', color: 'var(--warning)' },
          ].map((l) => (
            <div key={l.key} className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ background: l.color }} />
              <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{l.label}</span>
            </div>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradResume" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--positive)" stopOpacity={0.2} />
              <stop offset="95%" stopColor="var(--positive)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradAts" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.15} />
              <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradCareer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--warning)" stopOpacity={0.15} />
              <stop offset="95%" stopColor="var(--warning)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="week"
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[30, 100]}
            tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="resumeScore" name="Resume Score" stroke="var(--positive)" strokeWidth={2} fill="url(#gradResume)" />
          <Area type="monotone" dataKey="atsScore" name="ATS Score" stroke="var(--accent)" strokeWidth={2} fill="url(#gradAts)" />
          <Area type="monotone" dataKey="careerReadiness" name="Career Readiness" stroke="var(--warning)" strokeWidth={2} fill="url(#gradCareer)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}