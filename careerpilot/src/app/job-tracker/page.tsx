'use client';
import React, { useState, useEffect, useMemo } from 'react';
import AppLayout from '@/components/AppLayout';
import { useChat } from '@/lib/hooks/useChat';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import {
  Briefcase,
  Plus,
  Sparkles,
  X,
  ChevronDown,
  Building2,
  DollarSign,
  CalendarDays,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
  PhoneCall,
  Star,
  MoreHorizontal,
  TrendingUp,
} from 'lucide-react';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '—';
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

type ApplicationStatus =
  | 'Applied' |'Screening' |'Interview' |'Offer' |'Rejected' |'Withdrawn';

interface JobApplication {
  id: string;
  company: string;
  role: string;
  salary: string;
  applicationDate: string;
  status: ApplicationStatus;
  notes: string;
}

const STATUS_CONFIG: Record<
  ApplicationStatus,
  { icon: React.ElementType; color: string; bg: string; label: string }
> = {
  Applied: { icon: Clock, color: 'var(--info)', bg: 'rgba(59,130,246,0.1)', label: 'Applied' },
  Screening: { icon: PhoneCall, color: 'var(--warning)', bg: 'rgba(245,158,11,0.1)', label: 'Screening' },
  Interview: { icon: Star, color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', label: 'Interview' },
  Offer: { icon: CheckCircle2, color: 'var(--positive)', bg: 'rgba(16,185,129,0.1)', label: 'Offer' },
  Rejected: { icon: XCircle, color: 'var(--negative)', bg: 'rgba(239,68,68,0.1)', label: 'Rejected' },
  Withdrawn: { icon: MoreHorizontal, color: 'var(--muted-foreground)', bg: 'rgba(107,114,128,0.1)', label: 'Withdrawn' },
};

const STATUSES: ApplicationStatus[] = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];

const EMPTY_FORM: Omit<JobApplication, 'id'> = {
  company: '',
  role: '',
  salary: '',
  applicationDate: '',
  status: 'Applied',
  notes: '',
};

export default function JobTrackerPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoadingApps, setIsLoadingApps] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<JobApplication, 'id'>>(EMPTY_FORM);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [aiRecommendation, setAiRecommendation] = useState<string>('');
  const [loadingAiFor, setLoadingAiFor] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'All'>('All');

  const { response, isLoading, error, sendMessage } = useChat(
    'GEMINI',
    'gemini/gemini-2.5-flash',
    false
  );

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  useEffect(() => {
    if (response && loadingAiFor) {
      setAiRecommendation(response);
      setLoadingAiFor(null);
    }
  }, [response, loadingAiFor]);

  useEffect(() => {
    if (!user) return;
    fetchApplications();
  }, [user]);

  const fetchApplications = async () => {
    if (!user) return;
    setIsLoadingApps(true);
    try {
      const { data, error: fetchError } = await supabase
        .from('job_applications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (fetchError) {
        console.log('Job applications fetch error:', fetchError.message);
        return;
      }
      const mapped: JobApplication[] = (data || []).map(a => ({
        id: a.id,
        company: a.company,
        role: a.role,
        salary: a.salary || '',
        applicationDate: a.application_date || '',
        status: a.status as ApplicationStatus,
        notes: a.notes || '',
      }));
      setApplications(mapped);
      if (mapped.length > 0 && !selectedId) setSelectedId(mapped[0].id);
    } finally {
      setIsLoadingApps(false);
    }
  };

  const selectedApp = applications.find((a) => a.id === selectedId) ?? null;

  const filteredApps =
    filterStatus === 'All'
      ? applications
      : applications.filter((a) => a.status === filterStatus);

  const stats = {
    total: applications.length,
    active: applications.filter((a) => !['Rejected', 'Withdrawn'].includes(a.status)).length,
    interviews: applications.filter((a) => a.status === 'Interview').length,
    offers: applications.filter((a) => a.status === 'Offer').length,
  };

  async function handleAddApplication() {
    if (!form.company.trim() || !form.role.trim()) {
      toast.error('Company and role are required.');
      return;
    }
    if (!user) return;
    try {
      const { data, error: insertError } = await supabase
        .from('job_applications')
        .insert({
          user_id: user.id,
          company: form.company,
          role: form.role,
          salary: form.salary,
          application_date: form.applicationDate,
          status: form.status,
          notes: form.notes,
        })
        .select()
        .single();
      if (insertError) {
        toast.error(insertError.message);
        return;
      }
      // Log activity
      await supabase.from('activities').insert({
        user_id: user.id,
        activity_type: 'job_application',
        title: 'Job application added',
        detail: `${form.role} at ${form.company}`,
      });
      await fetchApplications();
      if (data) setSelectedId(data.id);
      setForm(EMPTY_FORM);
      setShowForm(false);
      setAiRecommendation('');
      toast.success('Application added!');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to add application');
    }
  }

  async function handleStatusChange(id: string, status: ApplicationStatus) {
    if (!user) return;
    const { error: updateError } = await supabase
      .from('job_applications')
      .update({ status })
      .eq('id', id)
      .eq('user_id', user.id);
    if (updateError) {
      toast.error(updateError.message);
      return;
    }
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
    if (selectedId === id) setAiRecommendation('');
  }

  async function handleDelete(id: string) {
    if (!user) return;
    const { error: deleteError } = await supabase
      .from('job_applications')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (deleteError) {
      toast.error(deleteError.message);
      return;
    }
    const remaining = applications.filter((a) => a.id !== id);
    setApplications(remaining);
    if (selectedId === id) {
      setSelectedId(remaining[0]?.id ?? null);
      setAiRecommendation('');
    }
    toast.success('Application deleted');
  }

  function handleGetRecommendation(app: JobApplication) {
    setLoadingAiFor(app.id);
    setAiRecommendation('');
    sendMessage([
      {
        role: 'system',
        content:
          'You are a career coach. Given a job application\'s details, provide 3 concise, actionable next-step recommendations. Format as a numbered list. Be specific and practical. Keep each point under 40 words.',
      },
      {
        role: 'user',
        content: `Job Application Details:
- Company: ${app.company}
- Role: ${app.role}
- Salary: ${app.salary || 'Not specified'}
- Application Date: ${app.applicationDate || 'Not specified'}
- Current Status: ${app.status}
- Notes: ${app.notes || 'None'}

What are the 3 best next steps I should take right now?`,
      },
    ]);
  }

  return (
    <AppLayout activePath="/job-tracker">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Job Tracker</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
              Track applications and get AI-powered next-step recommendations
            </p>
          </div>
          <button
            suppressHydrationWarning
            onClick={() => { setShowForm(true); setAiRecommendation(''); }}
            className="btn-primary flex items-center gap-2 text-sm px-4 py-2 shrink-0"
          >
            <Plus size={15} />
            Add Application
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total', value: stats.total, color: 'var(--foreground)', icon: Briefcase },
            { label: 'Active', value: stats.active, color: 'var(--info)', icon: TrendingUp },
            { label: 'Interviews', value: stats.interviews, color: '#a78bfa', icon: Star },
            { label: 'Offers', value: stats.offers, color: 'var(--positive)', icon: CheckCircle2 },
          ].map((s) => {
            const StatIcon = s.icon;
            return (
              <div
                key={s.label}
                className="rounded-xl border p-4 flex items-center gap-3"
                style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'var(--muted)' }}
                >
                  <StatIcon size={16} style={{ color: s.color }} />
                </div>
                <div>
                  <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Application Form */}
        {showForm && (
          <div
            className="rounded-xl border p-5"
            style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">New Application</h3>
              <button
                suppressHydrationWarning
                onClick={() => setShowForm(false)}
                className="btn-ghost p-1.5 rounded-lg"
              >
                <X size={15} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Company *</label>
                <div className="relative">
                  <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input className="input-base w-full pl-9" placeholder="e.g. Google" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Role *</label>
                <div className="relative">
                  <Briefcase size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input className="input-base w-full pl-9" placeholder="e.g. Senior Engineer" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Salary</label>
                <div className="relative">
                  <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input className="input-base w-full pl-9" placeholder="e.g. $120,000" value={form.salary} onChange={(e) => setForm((f) => ({ ...f, salary: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Application Date</label>
                <div className="relative">
                  <CalendarDays size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input type="date" className="input-base w-full pl-9" value={form.applicationDate} onChange={(e) => setForm((f) => ({ ...f, applicationDate: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Status</label>
                <div className="relative">
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--muted-foreground)' }} />
                  <select className="input-base w-full appearance-none pr-8" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ApplicationStatus }))}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Notes</label>
                <input className="input-base w-full" placeholder="Optional notes..." value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button suppressHydrationWarning onClick={handleAddApplication} className="btn-primary text-sm px-4 py-2">Add Application</button>
              <button suppressHydrationWarning onClick={() => setShowForm(false)} className="btn-ghost text-sm px-4 py-2">Cancel</button>
            </div>
          </div>
        )}

        {/* Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          {(['All', ...STATUSES] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              suppressHydrationWarning
              className="text-xs px-3 py-1.5 rounded-full border transition-all font-medium"
              style={{
                background: filterStatus === s ? 'var(--primary)' : 'var(--card)',
                color: filterStatus === s ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
                borderColor: filterStatus === s ? 'var(--primary)' : 'var(--border)',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Main content: list + detail */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Application List */}
          <div className="lg:col-span-2 rounded-xl border overflow-hidden" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
            <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <p className="text-xs font-semibold">{filteredApps.length} Application{filteredApps.length !== 1 ? 's' : ''}</p>
            </div>
            {isLoadingApps ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 size={20} className="animate-spin" style={{ color: 'var(--muted-foreground)' }} />
              </div>
            ) : filteredApps.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Briefcase size={28} className="mx-auto mb-2" style={{ color: 'var(--muted-foreground)' }} />
                <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>No applications yet</p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {filteredApps.map((app) => {
                  const sc = STATUS_CONFIG[app.status];
                  const StatusIcon = sc.icon;
                  const isSelected = selectedId === app.id;
                  return (
                    <button
                      key={app.id}
                      onClick={() => { setSelectedId(app.id); setAiRecommendation(''); }}
                      suppressHydrationWarning
                      className="w-full px-4 py-3 text-left transition-colors"
                      style={{
                        background: isSelected ? 'rgba(110,231,183,0.05)' : 'transparent',
                        borderLeft: isSelected ? '2px solid var(--primary)' : '2px solid transparent',
                      }}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold truncate pr-2">{app.company}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium shrink-0 flex items-center gap-1" style={{ background: sc.bg, color: sc.color, fontSize: '10px' }}>
                          <StatusIcon size={10} />
                          {sc.label}
                        </span>
                      </div>
                      <p className="text-xs truncate" style={{ color: 'var(--muted-foreground)' }}>{app.role}</p>
                      <div className="flex items-center gap-3 mt-1">
                        {app.salary && <span className="text-xs font-mono" style={{ color: 'var(--positive)', fontSize: '10px' }}>{app.salary}</span>}
                        {app.applicationDate && <span className="text-xs" style={{ color: 'var(--muted-foreground)', fontSize: '10px' }}>{formatDate(app.applicationDate)}</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Detail Panel */}
          <div className="lg:col-span-3 space-y-4">
            {selectedApp ? (
              <>
                <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-lg truncate">{selectedApp.company}</h3>
                      <p className="text-sm mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{selectedApp.role}</p>
                    </div>
                    <button suppressHydrationWarning onClick={() => handleDelete(selectedApp.id)} className="btn-ghost p-1.5 rounded-lg ml-2 shrink-0" title="Delete application">
                      <X size={14} style={{ color: 'var(--negative)' }} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {[
                      { label: 'Salary', value: selectedApp.salary || '—', icon: DollarSign, color: 'var(--positive)' },
                      { label: 'Applied', value: selectedApp.applicationDate ? formatDate(selectedApp.applicationDate) : '—', icon: CalendarDays, color: 'var(--info)' },
                    ].map((item) => {
                      const ItemIcon = item.icon;
                      return (
                        <div key={item.label} className="rounded-lg p-3 border" style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
                          <div className="flex items-center gap-1.5 mb-1">
                            <ItemIcon size={12} style={{ color: item.color }} />
                            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{item.label}</p>
                          </div>
                          <p className="text-sm font-semibold">{item.value}</p>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mb-4">
                    <p className="text-xs font-medium mb-2" style={{ color: 'var(--muted-foreground)' }}>Update Status</p>
                    <div className="flex flex-wrap gap-2">
                      {STATUSES.map((s) => {
                        const sc = STATUS_CONFIG[s];
                        const StatusIcon = sc.icon;
                        const isActive = selectedApp.status === s;
                        return (
                          <button key={s} onClick={() => handleStatusChange(selectedApp.id, s)} suppressHydrationWarning
                            className="flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-all font-medium"
                            style={{ background: isActive ? sc.bg : 'transparent', color: isActive ? sc.color : 'var(--muted-foreground)', borderColor: isActive ? sc.color : 'var(--border)' }}>
                            <StatusIcon size={11} />{s}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {selectedApp.notes && (
                    <div className="rounded-lg p-3 border" style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
                      <p className="text-xs font-medium mb-1" style={{ color: 'var(--muted-foreground)' }}>Notes</p>
                      <p className="text-sm">{selectedApp.notes}</p>
                    </div>
                  )}
                </div>
                <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles size={15} style={{ color: 'var(--primary)' }} />
                      <h3 className="text-sm font-semibold">AI Next-Step Recommendations</h3>
                    </div>
                    <button suppressHydrationWarning onClick={() => handleGetRecommendation(selectedApp)} disabled={isLoading && loadingAiFor === selectedApp.id} className="btn-primary flex items-center gap-1.5 text-xs px-3 py-1.5">
                      {isLoading && loadingAiFor === selectedApp.id ? <><Loader2 size={12} className="animate-spin" />Thinking...</> : <><Sparkles size={12} />Get Recommendations</>}
                    </button>
                  </div>
                  {!aiRecommendation && !(isLoading && loadingAiFor === selectedApp.id) && (
                    <div className="rounded-lg p-4 border border-dashed text-center" style={{ borderColor: 'var(--border)' }}>
                      <Sparkles size={20} className="mx-auto mb-2" style={{ color: 'var(--muted-foreground)' }} />
                      <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Click &quot;Get Recommendations&quot; to receive AI-powered next steps tailored to this application.</p>
                    </div>
                  )}
                  {isLoading && loadingAiFor === selectedApp.id && !aiRecommendation && (
                    <div className="flex items-center gap-3 py-4">
                      <Loader2 size={16} className="animate-spin shrink-0" style={{ color: 'var(--primary)' }} />
                      <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Gemini is analyzing your application...</p>
                    </div>
                  )}
                  {aiRecommendation && (
                    <div className="rounded-lg p-4 border" style={{ borderColor: 'var(--border)', background: 'var(--muted)' }}>
                      <div className="space-y-3">
                        {aiRecommendation.split('\n').filter((line) => line.trim()).map((line, i) => (
                          <div key={i} className="flex items-start gap-2.5">
                            {/^\d+\./.test(line.trim()) ? (
                              <>
                                <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5" style={{ background: 'var(--primary)', color: 'var(--primary-foreground)', fontSize: '10px' }}>
                                  {line.trim().match(/^(\d+)/)?.[1]}
                                </span>
                                <p className="text-sm leading-relaxed">{line.trim().replace(/^\d+\.\s*/, '')}</p>
                              </>
                            ) : (
                              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>{line}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="rounded-xl border p-10 text-center" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                <Briefcase size={32} className="mx-auto mb-3" style={{ color: 'var(--muted-foreground)' }} />
                <p className="text-sm font-medium mb-1">No application selected</p>
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Select an application from the list or add a new one.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
