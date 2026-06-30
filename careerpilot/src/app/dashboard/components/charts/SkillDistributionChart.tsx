'use client';
import React from 'react';
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from 'recharts';

const data = [
  { id: 'skill-frontend', name: 'Frontend', value: 85, fill: 'var(--positive)' },
  { id: 'skill-backend', name: 'Backend', value: 62, fill: 'var(--accent)' },
  { id: 'skill-devops', name: 'DevOps', value: 38, fill: 'var(--warning)' },
  { id: 'skill-data', name: 'Data / ML', value: 24, fill: 'var(--negative)' },
];

const categories = [
  { id: 'cat-frontend', label: 'Frontend', value: 85, color: 'var(--positive)' },
  { id: 'cat-backend', label: 'Backend', value: 62, color: 'var(--accent)' },
  { id: 'cat-devops', label: 'DevOps', value: 38, color: 'var(--warning)' },
  { id: 'cat-data', label: 'Data / ML', value: 24, color: 'var(--negative)' },
];

export default function SkillDistributionChart() {
  return (
    <div
      className="rounded-xl border p-5 h-full"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="mb-4">
        <h3 className="text-sm font-semibold">Skill Distribution</h3>
        <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>Proficiency by category</p>
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <RadialBarChart
          innerRadius="30%"
          outerRadius="100%"
          data={data}
          startAngle={90}
          endAngle={-270}
        >
          <RadialBar
            dataKey="value"
            cornerRadius={4}
            background={{ fill: 'var(--muted)' }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const d = payload?.[0];
              return (
                <div
                  className="rounded-lg px-3 py-2 border shadow-xl text-xs"
                  style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
                >
                  <p className="font-semibold">{d?.payload?.name}</p>
                  <p style={{ color: d?.payload?.fill }}>{d?.value}% proficiency</p>
                </div>
              );
            }}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="space-y-2 mt-2">
        {categories?.map((cat) => (
          <div key={cat?.id} className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: cat?.color }} />
            <span className="text-xs flex-1" style={{ color: 'var(--muted-foreground)' }}>{cat?.label}</span>
            <div className="w-24 progress-bar">
              <div className="progress-bar-fill" style={{ width: `${cat?.value}%`, background: cat?.color }} />
            </div>
            <span className="text-xs font-mono font-semibold tabular-nums w-8 text-right" style={{ color: cat?.color }}>
              {cat?.value}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}