'use client';
import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { History, Download, CheckCircle2, Clock, AlertTriangle, TrendingUp, Eye, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';

interface ResumeVersion {
  id: string;
  filename: string;
  uploadDate: string;
  atsScore: number;
  resumeScore: number;
  status: 'analyzed' | 'processing' | 'failed';
  size: string;
  version: number;
  improvements: string[];
  targetRole: string;
  filePath?: string;
}

const statusConfig = {
  analyzed: { icon: CheckCircle2, color: 'var(--positive)', label: 'Analyzed' },
  processing: { icon: Clock, color: 'var(--warning)', label: 'Processing' },
  failed: { icon: AlertTriangle, color: 'var(--negative)', label: 'Failed' },
};

export default function ResumeHistoryPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [resumeHistory, setResumeHistory] = useState<ResumeVersion[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('resumes')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        if (error) {
          console.log('Resume history fetch error:', error.message);
          return;
        }
        const mapped: ResumeVersion[] = (data || []).map((r, idx) => ({
          id: r.id,
          filename: r.filename,
          uploadDate: new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          atsScore: r.ats_score || 0,
          resumeScore: r.resume_score || 0,
          status: r.status as 'analyzed' | 'processing' | 'failed',
          size: r.file_size || '',
          version: r.version || (data.length - idx),
          improvements: r.improvements || [],
          targetRole: r.target_role || '',
          filePath: r.file_path,
        }));
        setResumeHistory(mapped);
        if (mapped.length > 0) setSelectedId(mapped[0].id);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [user]);

  const selected = resumeHistory.find(r => r.id === selectedId);

  const handleDownload = async (filePath?: string, filename?: string) => {
    if (!filePath) return;
    const { data, error } = await supabase.storage.from('resumes').download(filePath);
    if (error || !data) return;
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'resume';
    a.click();
    URL.revokeObjectURL(url);
  };

  const scoreImprovement = resumeHistory.length >= 2
    ? resumeHistory[0].resumeScore - resumeHistory[resumeHistory.length - 1].resumeScore
    : 0;
  const atsImprovement = resumeHistory.length >= 2
    ? resumeHistory[0].atsScore - resumeHistory[resumeHistory.length - 1].atsScore
    : 0;

  return (
    <AppLayout activePath="/resume-history">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Resume History</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
            Track your resume improvements over time
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 size={32} className="animate-spin" style={{ color: 'var(--primary)' }} />
          </div>
        ) : resumeHistory.length === 0 ? (
          <div className="rounded-xl border p-12 text-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <History size={40} className="mx-auto mb-3" style={{ color: 'var(--muted-foreground)' }} />
            <p className="font-semibold mb-1">No resume history yet</p>
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Upload your first resume to start tracking improvements.</p>
          </div>
        ) : (
          <>
            {/* Progress summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Total Versions', value: resumeHistory.length, unit: 'uploads', color: 'var(--accent)' },
                { label: 'Resume Score Gain', value: scoreImprovement >= 0 ? `+${scoreImprovement}` : `${scoreImprovement}`, unit: 'points', color: 'var(--positive)' },
                { label: 'ATS Score Gain', value: atsImprovement >= 0 ? `+${atsImprovement}` : `${atsImprovement}`, unit: 'points', color: 'var(--info)' },
              ].map(stat => (
                <div key={stat.label} className="rounded-xl border p-4" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--muted-foreground)' }}>{stat.label}</p>
                  <p className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
                  <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{stat.unit}</p>
                </div>
              ))}
            </div>

            {/* Score trend */}
            <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={15} style={{ color: 'var(--positive)' }} />
                <h3 className="text-sm font-semibold">Score Progression</h3>
              </div>
              <div className="flex items-end gap-3 h-24">
                {[...resumeHistory].reverse().map((rv, i) => (
                  <div key={rv.id} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs font-mono" style={{ color: 'var(--positive)' }}>{rv.resumeScore || '—'}</span>
                    <div
                      className="w-full rounded-t-lg transition-all"
                      style={{
                        height: `${((rv.resumeScore || 0) / 100) * 80}px`,
                        background: i === resumeHistory.length - 1 ? 'var(--primary)' : 'rgba(110,231,183,0.3)',
                        minHeight: '4px',
                      }}
                    />
                    <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>v{rv.version}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Version list + detail */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              {/* List */}
              <div className="lg:col-span-2 rounded-xl border overflow-hidden" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                  <p className="text-xs font-semibold">All Versions</p>
                </div>
                <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {resumeHistory.map(rv => {
                    const sc = statusConfig[rv.status] || statusConfig.processing;
                    const StatusIcon = sc.icon;
                    const isSelected = selectedId === rv.id;
                    return (
                      <button
                        key={rv.id}
                        onClick={() => setSelectedId(rv.id)}
                        suppressHydrationWarning
                        className="w-full px-4 py-3 text-left transition-colors"
                        style={{
                          background: isSelected ? 'rgba(110,231,183,0.05)' : 'transparent',
                          borderLeft: isSelected ? '2px solid var(--primary)' : '2px solid transparent',
                        }}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-1.5">
                            <StatusIcon size={12} style={{ color: sc.color }} />
                            <span className="text-xs font-semibold">Version {rv.version}</span>
                            {rv.id === resumeHistory[0].id && (
                              <span className="text-xs px-1.5 py-0.5 rounded-full font-medium" style={{ background: 'var(--positive-bg)', color: 'var(--positive)', fontSize: '10px' }}>Latest</span>
                            )}
                          </div>
                          <span className="text-xs font-mono" style={{ color: 'var(--positive)' }}>{rv.resumeScore || '—'}</span>
                        </div>
                        <p className="text-xs truncate" style={{ color: 'var(--muted-foreground)' }}>{rv.filename}</p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)', fontSize: '10px' }}>{rv.uploadDate}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Detail */}
              {selected && (
                <div className="lg:col-span-3 rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold">{selected.filename}</h3>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                        {selected.uploadDate} · {selected.size} {selected.targetRole ? `· ${selected.targetRole}` : ''}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button className="btn-ghost text-xs py-1.5 px-3 gap-1.5">
                        <Eye size={12} />View
                      </button>
                      <button onClick={() => handleDownload(selected.filePath, selected.filename)} className="btn-ghost text-xs py-1.5 px-3 gap-1.5">
                        <Download size={12} />Download
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {[
                      { label: 'Resume Score', value: selected.resumeScore, color: 'var(--positive)' },
                      { label: 'ATS Score', value: selected.atsScore, color: 'var(--info)' },
                    ].map(s => (
                      <div key={s.label} className="rounded-lg p-3 border" style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
                        <p className="text-xs mb-1" style={{ color: 'var(--muted-foreground)' }}>{s.label}</p>
                        <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value || '—'}<span className="text-sm font-normal">/100</span></p>
                        <div className="progress-bar mt-2">
                          <div className="progress-bar-fill" style={{ width: `${s.value || 0}%`, background: s.color }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {selected.improvements?.length > 0 && (
                    <div>
                      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--muted-foreground)' }}>Changes in this version</p>
                      <ul className="space-y-1.5">
                        {selected.improvements.map((imp, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 size={13} className="mt-0.5 shrink-0" style={{ color: 'var(--positive)' }} />
                            <span style={{ color: 'var(--muted-foreground)' }}>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
