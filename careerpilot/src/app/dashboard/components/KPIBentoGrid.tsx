'use client';
import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import {
  FileText,
  Cpu,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Mic2,
  BookOpen,
  ArrowUp,
  ArrowDown,
  Minus,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import Icon from '@/components/ui/AppIcon';


interface LiveResumeKPIs {
  resumeScore: number;
  atsScore: number;
  updatedAt: string | null;
}

interface KPICardData {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
  trendLabel: string;
  icon: React.ElementType;
  color: 'positive' | 'negative' | 'warning' | 'info' | 'accent';
  isHero?: boolean;
  isAlert?: boolean;
  subtext?: string;
}

const colorMap = {
  positive: { text: 'var(--positive)', bg: 'var(--positive-bg)', border: 'rgba(110,231,183,0.15)' },
  negative: { text: 'var(--negative)', bg: 'var(--negative-bg)', border: 'rgba(248,113,113,0.25)' },
  warning: { text: 'var(--warning)', bg: 'var(--warning-bg)', border: 'rgba(251,191,36,0.15)' },
  info: { text: 'var(--info)', bg: 'var(--info-bg)', border: 'rgba(129,140,248,0.15)' },
  accent: { text: 'var(--accent)', bg: 'rgba(129,140,248,0.08)', border: 'rgba(129,140,248,0.15)' },
};

function TrendIcon({ trend }: { trend: 'up' | 'down' | 'neutral' }) {
  if (trend === 'up') return <ArrowUp size={12} />;
  if (trend === 'down') return <ArrowDown size={12} />;
  return <Minus size={12} />;
}

function buildKPICards(liveKPIs: LiveResumeKPIs | null): KPICardData[] {
  const resumeScore = liveKPIs?.resumeScore ?? 0;
  const atsScore = liveKPIs?.atsScore ?? 0;
  const hasData = liveKPIs !== null;

  const resumeSubtext = hasData
    ? liveKPIs!.updatedAt
      ? `Last analyzed ${new Date(liveKPIs!.updatedAt).toLocaleDateString()}`
      : 'Resume analyzed' : 'No resume analyzed yet';

  return [
    {
      id: 'kpi-resume-score',
      label: 'Resume Score',
      value: resumeScore,
      unit: '/100',
      trend: resumeScore >= 70 ? 'up' : resumeScore >= 50 ? 'neutral' : 'down',
      trendValue: resumeScore >= 70 ? 'Good' : resumeScore >= 50 ? 'Fair' : 'Low',
      trendLabel: 'overall quality',
      icon: FileText,
      color: 'positive',
      isHero: true,
      subtext: resumeSubtext,
    },
    {
      id: 'kpi-ats-score',
      label: 'ATS Score',
      value: atsScore,
      unit: '/100',
      trend: atsScore >= 70 ? 'up' : atsScore >= 50 ? 'neutral' : 'down',
      trendValue: atsScore >= 70 ? 'Passes' : 'Needs work',
      trendLabel: 'ATS filters',
      icon: Cpu,
      color: 'info',
      subtext: atsScore >= 70 ? 'Passes most ATS filters' : 'Improve for ATS compatibility',
    },
    {
      id: 'kpi-career-readiness',
      label: 'Career Readiness',
      value: '64',
      unit: '%',
      trend: 'up',
      trendValue: '+8%',
      trendLabel: 'this month',
      icon: TrendingUp,
      color: 'warning',
      subtext: 'Target: 85% for SWE roles',
    },
    {
      id: 'kpi-skills-matched',
      label: 'Skills Matched',
      value: '18',
      unit: '/26',
      trend: 'up',
      trendValue: '+3',
      trendLabel: 'skills added',
      icon: CheckCircle2,
      color: 'positive',
      subtext: '69% match rate',
    },
    {
      id: 'kpi-missing-skills',
      label: 'Missing Skills',
      value: 8,
      unit: 'critical',
      trend: 'down',
      trendValue: '-2',
      trendLabel: 'resolved this week',
      icon: AlertTriangle,
      color: 'negative',
      isAlert: true,
      subtext: 'TypeScript, Docker, AWS top priority',
    },
    {
      id: 'kpi-interview-readiness',
      label: 'Interview Readiness',
      value: '52',
      unit: '%',
      trend: 'neutral',
      trendValue: '0%',
      trendLabel: 'no change',
      icon: Mic2,
      color: 'warning',
      subtext: '4 mock sessions completed',
    },
    {
      id: 'kpi-learning-progress',
      label: 'Learning Progress',
      value: '34',
      unit: '%',
      trend: 'up',
      trendValue: '+12%',
      trendLabel: 'this month',
      icon: BookOpen,
      color: 'accent',
      subtext: '3 of 9 courses finished',
    },
  ];
}

export default function KPIBentoGrid() {
  const { user } = useAuth();
  const supabase = createClient();
  const [liveKPIs, setLiveKPIs] = useState<LiveResumeKPIs | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const fetchLatestResume = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('resumes')
          .select('resume_score, ats_score, updated_at')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error) {
          console.log('KPI fetch error:', error.message);
          return;
        }

        if (data) {
          setLiveKPIs({
            resumeScore: data.resume_score ?? 0,
            atsScore: data.ats_score ?? 0,
            updatedAt: data.updated_at,
          });
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchLatestResume();

    // Real-time subscription for resumes table — sync KPI scores instantly
    channelRef.current = supabase
      .channel(`kpi_resumes_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'resumes',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const row = payload.new as any;
          setLiveKPIs({
            resumeScore: row.resume_score ?? 0,
            atsScore: row.ats_score ?? 0,
            updatedAt: row.updated_at,
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'resumes',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const row = payload.new as any;
          // Only update if this is the active resume with a real score
          if (row.is_active && (row.resume_score > 0 || row.ats_score > 0)) {
            setLiveKPIs({
              resumeScore: row.resume_score ?? 0,
              atsScore: row.ats_score ?? 0,
              updatedAt: row.updated_at,
            });
          }
        }
      )
      .subscribe();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [user]);

  const kpiCards = buildKPICards(liveKPIs);
  const heroCard = kpiCards.find((c) => c.isHero)!;
  const row1Rest = kpiCards.filter((c) => !c.isHero).slice(0, 2);
  const row2Cards = kpiCards.filter((c) => !c.isHero).slice(2);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className={`rounded-xl border p-4 animate-pulse ${i === 0 ? 'sm:col-span-2 lg:col-span-2 xl:col-span-2 2xl:col-span-2' : ''}`}
            style={{ background: 'var(--card)', borderColor: 'var(--border)', minHeight: i === 0 ? '140px' : '100px' }}
          >
            <div className="flex items-center justify-center h-full">
              <Loader2 size={16} className="animate-spin" style={{ color: 'var(--muted-foreground)' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
      {/* Hero card — spans 2 cols */}
      <HeroKPICard card={heroCard} />

      {/* Row 1 rest */}
      {row1Rest.map((card) => (
        <SmallKPICard key={card.id} card={card} />
      ))}

      {/* Row 2 — 4 cards */}
      {row2Cards.map((card) => (
        <SmallKPICard key={card.id} card={card} />
      ))}
    </div>
  );
}

function HeroKPICard({ card }: { card: KPICardData }) {
  const colors = colorMap[card.color];
  const Icon = card.icon;

  return (
    <div
      className="sm:col-span-2 lg:col-span-2 xl:col-span-2 2xl:col-span-2 rounded-xl p-6 border card-hover relative overflow-hidden"
      style={{ background: 'var(--card)', borderColor: colors.border }}
    >
      {/* Background accent */}
      <div
        className="absolute top-0 right-0 w-48 h-48 rounded-full opacity-5 pointer-events-none"
        style={{ background: colors.text, transform: 'translate(30%, -30%)', filter: 'blur(40px)' }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="section-label mb-1">{card.label}</p>
            <div className="flex items-end gap-2">
              <span
                className="tabular-nums leading-none"
                style={{ fontSize: '48px', fontWeight: 800, color: colors.text }}
              >
                {card.value}
              </span>
              <span className="text-xl font-semibold mb-1.5" style={{ color: 'var(--muted-foreground)' }}>
                {card.unit}
              </span>
            </div>
          </div>
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: colors.bg, border: `1px solid ${colors.border}` }}
          >
            <Icon size={22} style={{ color: colors.text }} />
          </div>
        </div>

        {/* Progress bar */}
        <div className="progress-bar mb-3">
          <div
            className="progress-bar-fill"
            style={{ width: `${card.value}%`, background: colors.text }}
          />
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{card.subtext}</p>
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ background: colors.bg, color: colors.text }}
          >
            <TrendIcon trend={card.trend} />
            {card.trendValue} {card.trendLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

function SmallKPICard({ card }: { card: KPICardData }) {
  const colors = colorMap[card.color];
  const Icon = card.icon;

  const cardContent = (
    <div
      className="rounded-xl p-4 border card-hover relative overflow-hidden"
      style={{
        background: card.isAlert
          ? `linear-gradient(135deg, var(--card) 60%, ${colors.bg})`
          : 'var(--card)',
        borderColor: colors.border,
      }}
    >
      {card.isAlert && (
        <div className="absolute top-3 right-3">
          <span
            className="w-2 h-2 rounded-full block"
            style={{ background: 'var(--negative)', boxShadow: '0 0 6px var(--negative)' }}
          />
        </div>
      )}
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: colors.bg, border: `1px solid ${colors.border}` }}
        >
          <Icon size={16} style={{ color: colors.text }} />
        </div>
        <span
          className="inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-full"
          style={{ background: colors.bg, color: colors.text }}
        >
          <TrendIcon trend={card.trend} />
          {card.trendValue}
        </span>
      </div>

      <p className="text-xs font-medium mb-1" style={{ color: 'var(--muted-foreground)' }}>{card.label}</p>
      <div className="flex items-baseline gap-1">
        <span className="tabular-nums font-bold" style={{ fontSize: '24px', color: colors.text }}>{card.value}</span>
        <span className="text-sm font-medium" style={{ color: 'var(--muted-foreground)' }}>{card.unit}</span>
      </div>
      {card.subtext && (
        <p className="text-xs mt-2 truncate" style={{ color: 'var(--muted-foreground)' }}>{card.subtext}</p>
      )}
      {card.id === 'kpi-learning-progress' && (
        <p className="text-xs mt-2 font-medium" style={{ color: 'var(--accent)' }}>
          View roadmap &rarr;
        </p>
      )}
    </div>
  );

  if (card.id === 'kpi-learning-progress') {
    return (
      <Link href="/learning-roadmap" className="block">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}