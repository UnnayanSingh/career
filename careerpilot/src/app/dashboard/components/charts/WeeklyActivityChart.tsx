'use client';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,  } from 'recharts';

const data = [
  { day: 'Mon', analyses: 2, uploads: 1, chats: 4 },
  { day: 'Tue', analyses: 1, uploads: 0, chats: 6 },
  { day: 'Wed', analyses: 3, uploads: 2, chats: 3 },
  { day: 'Thu', analyses: 1, uploads: 1, chats: 8 },
  { day: 'Fri', analyses: 4, uploads: 1, chats: 5 },
  { day: 'Sat', analyses: 2, uploads: 0, chats: 2 },
  { day: 'Sun', analyses: 0, uploads: 0, chats: 1 },
];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl px-4 py-3 shadow-xl border"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--muted-foreground)' }}>{label}</p>
      {payload.map((entry: any, i: number) => (
        <div key={`weekly-tooltip-${i}`} className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: entry.fill }} />
            <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{entry.name}</span>
          </div>
          <span className="text-xs font-bold tabular-nums" style={{ color: entry.fill }}>{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function WeeklyActivityChart() {
  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold">Weekly Activity</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>Analyses, uploads, and AI chat sessions this week</p>
        </div>
        <span className="badge-info">This Week</span>
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} barSize={10} barGap={3} margin={{ top: 0, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="analyses" name="Analyses" fill="var(--positive)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="uploads" name="Uploads" fill="var(--accent)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="chats" name="AI Chats" fill="var(--warning)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}