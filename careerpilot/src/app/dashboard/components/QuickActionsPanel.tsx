'use client';

import React from 'react';
import Link from 'next/link';
import { Upload, TrendingUp, MessageSquare, Map, Mic2, ArrowRight } from 'lucide-react';

const actions = [
  { id: 'qa-upload', label: 'Upload Resume', desc: 'Analyze a new version', href: '/resume', icon: Upload, color: 'var(--positive)' },
  { id: 'qa-career', label: 'Career Analysis', desc: 'Full readiness report', href: '/career-analysis', icon: TrendingUp, color: 'var(--accent)' },
  { id: 'qa-chat', label: 'AI Assistant', desc: 'Get career guidance', href: '/ai-assistant', icon: MessageSquare, color: 'var(--warning)' },
  { id: 'qa-roadmap', label: 'Generate Roadmap', desc: 'Build your learning path', href: '/roadmap', icon: Map, color: 'var(--info)' },
  { id: 'qa-interview', label: 'Interview Prep', desc: 'Practice mock interviews', href: '/interview-prep', icon: Mic2, color: 'var(--negative)' },
];

export default function QuickActionsPanel() {
  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <h3 className="text-sm font-semibold mb-4">Quick Actions</h3>
      <div className="space-y-2">
        {actions?.map((action) => (
          <Link
            key={action?.id}
            href={action?.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group hover:bg-[var(--muted)]"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: `${action?.color}18`, border: `1px solid ${action?.color}30` }}
            >
              <action.icon size={15} style={{ color: action?.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{action?.label}</p>
              <p className="text-xs truncate" style={{ color: 'var(--muted-foreground)' }}>{action?.desc}</p>
            </div>
            <ArrowRight
              size={14}
              className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: 'var(--muted-foreground)' }}
            />
          </Link>
        ))}
      </div>
    </div>
  );
}