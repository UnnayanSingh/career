import React from 'react';
import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';

const insights = [
  { id: 'insight-001', text: 'Adding TypeScript to your resume could increase your ATS score by ~8 points for SWE roles.' },
  { id: 'insight-002', text: 'Your Backend proficiency (62%) is the biggest gap vs your target roles — focus here first.' },
  { id: 'insight-003', text: 'Completing the Docker + Kubernetes module would unlock 4 more job matches.' },
];

export default function AIInsightCard() {
  return (
    <div
      className="rounded-xl border p-5 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(110,231,183,0.06) 0%, rgba(129,140,248,0.06) 100%)',
        borderColor: 'rgba(110,231,183,0.2)',
      }}
    >
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--primary), transparent)', transform: 'translate(30%, -30%)', filter: 'blur(30px)' }}
      />
      <div className="flex items-center gap-2 mb-4 relative z-10">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(110,231,183,0.15)', border: '1px solid rgba(110,231,183,0.3)' }}
        >
          <Sparkles size={14} style={{ color: 'var(--primary)' }} />
        </div>
        <h3 className="text-sm font-semibold">AI Insights</h3>
      </div>
      <div className="space-y-3 relative z-10">
        {insights?.map((insight) => (
          <div key={insight?.id} className="flex gap-2">
            <span
              className="w-1 h-1 rounded-full mt-2 shrink-0"
              style={{ background: 'var(--primary)' }}
            />
            <p className="text-xs leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
              {insight?.text}
            </p>
          </div>
        ))}
      </div>
      <Link
        href="/ai-assistant"
        className="flex items-center gap-1 mt-4 text-xs font-semibold relative z-10"
        style={{ color: 'var(--primary)' }}
      >
        Ask AI for more insights
        <ArrowRight size={12} />
      </Link>
    </div>
  );
}