'use client';
import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { useChat } from '@/lib/hooks/useChat';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Sparkles, Loader2, CheckCircle2, AlertTriangle, Target, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEffect } from 'react';

interface CareerAnalysis {
  overallScore: number;
  targetRole: string;
  readinessLevel: string;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
  timelineMonths: number;
  categories: { name: string; score: number; status: 'good' | 'fair' | 'poor' }[];
}

const defaultAnalysis: CareerAnalysis = {
  overallScore: 64,
  targetRole: 'Senior Software Engineer',
  readinessLevel: 'Developing',
  strengths: [
    'Strong frontend development skills (React, Node.js)',
    'Solid project portfolio with real-world applications',
    'Good understanding of REST APIs and databases',
    'Agile/Scrum experience in team environments',
  ],
  gaps: [
    'Missing cloud infrastructure skills (AWS/GCP)',
    'No containerization experience (Docker/Kubernetes)',
    'TypeScript proficiency needs improvement',
    'System design knowledge below senior-level expectations',
  ],
  recommendations: [
    'Complete AWS Cloud Practitioner certification (6-8 weeks)',
    'Build 2 Docker-containerized projects for portfolio',
    'Migrate existing projects to TypeScript',
    'Study system design patterns — read "Designing Data-Intensive Applications"',
    'Contribute to 1-2 open source projects for visibility',
  ],
  timelineMonths: 4,
  categories: [
    { name: 'Technical Skills', score: 72, status: 'fair' },
    { name: 'System Design', score: 45, status: 'poor' },
    { name: 'Cloud & DevOps', score: 38, status: 'poor' },
    { name: 'Soft Skills', score: 80, status: 'good' },
    { name: 'Portfolio Quality', score: 75, status: 'good' },
    { name: 'Interview Readiness', score: 52, status: 'fair' },
  ],
};

const statusColor = {
  good: { text: 'var(--positive)', bg: 'var(--positive-bg)' },
  fair: { text: 'var(--warning)', bg: 'var(--warning-bg)' },
  poor: { text: 'var(--negative)', bg: 'var(--negative-bg)' },
};

export default function CareerAnalysisPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [targetRole, setTargetRole] = useState('Senior Software Engineer');
  const [currentRole, setCurrentRole] = useState('Frontend Developer');
  const [yearsExp, setYearsExp] = useState('2');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<CareerAnalysis>(defaultAnalysis);
  const [hasAnalyzed, setHasAnalyzed] = useState(true);
  const [aiInsight, setAiInsight] = useState('');

  const { response, isLoading, error, sendMessage } = useChat('OPEN_AI', 'gpt-4o', false);

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  useEffect(() => {
    if (response && !isLoading) {
      setAiInsight(response);
      setIsAnalyzing(false);
    }
  }, [response, isLoading]);

  const handleAnalyze = async () => {
    if (!targetRole.trim()) return;
    setIsAnalyzing(true);
    setAiInsight('');

    const prompt = `As a career coach, analyze the career readiness of someone who is currently a ${currentRole} with ${yearsExp} years of experience, targeting a ${targetRole} role.

Provide a JSON response with this exact structure:
{
  "overallScore": <number 0-100>,
  "targetRole": "${targetRole}",
  "readinessLevel": "<Beginner|Developing|Intermediate|Advanced|Ready>",
  "strengths": [<4 specific strengths as strings>],
  "gaps": [<4 specific gaps as strings>],
  "recommendations": [<5 actionable recommendations as strings>],
  "timelineMonths": <number>,
  "categories": [
    {"name": "Technical Skills", "score": <0-100>, "status": "<good|fair|poor>"},
    {"name": "System Design", "score": <0-100>, "status": "<good|fair|poor>"},
    {"name": "Cloud & DevOps", "score": <0-100>, "status": "<good|fair|poor>"},
    {"name": "Soft Skills", "score": <0-100>, "status": "<good|fair|poor>"},
    {"name": "Portfolio Quality", "score": <0-100>, "status": "<good|fair|poor>"},
    {"name": "Interview Readiness", "score": <0-100>, "status": "<good|fair|poor>"}
  ]
}

Return ONLY the JSON, no markdown, no explanation.`;

    sendMessage([
      { role: 'system', content: 'You are a career analysis AI. Always respond with valid JSON only.' },
      { role: 'user', content: prompt },
    ], { temperature: 0.3, max_tokens: 1500 });
  };

  useEffect(() => {
    if (response && !isLoading && isAnalyzing) {
      try {
        const cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
        const parsed = JSON.parse(cleaned) as CareerAnalysis;
        setAnalysis(parsed);
        setHasAnalyzed(true);
        setIsAnalyzing(false);

        // Log career analysis activity to Supabase
        if (user) {
          supabase.from('activities').insert({
            user_id: user.id,
            activity_type: 'analysis',
            title: 'Career readiness analysis complete',
            detail: `${parsed.targetRole} · Score: ${parsed.overallScore}/100 · ${parsed.readinessLevel}`,
          }).then(({ error: actErr }) => {
            if (actErr) console.log('Activity log error:', actErr.message);
          });
        }
      } catch {
        setIsAnalyzing(false);
        toast.error('Analysis failed. Please try again.');
      }
    }
  }, [response, isLoading]);

  return (
    <AppLayout activePath="/career-analysis">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Career Readiness Analysis</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
            AI-powered assessment of your readiness for your target role
          </p>
        </div>

        {/* Input form */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold mb-4">Configure Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Current Role</label>
              <input
                value={currentRole}
                onChange={e => setCurrentRole(e.target.value)}
                className="input-base text-sm"
                placeholder="e.g. Frontend Developer"
                suppressHydrationWarning
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Target Role</label>
              <input
                value={targetRole}
                onChange={e => setTargetRole(e.target.value)}
                className="input-base text-sm"
                placeholder="e.g. Senior Software Engineer"
                suppressHydrationWarning
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Years of Experience</label>
              <select
                value={yearsExp}
                onChange={e => setYearsExp(e.target.value)}
                className="input-base text-sm"
              >
                {['0-1', '1', '2', '3', '4', '5', '6-8', '8+'].map(y => (
                  <option key={y} value={y}>{y} years</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || isLoading}
              className="btn-primary"
            >
              {isAnalyzing || isLoading ? (
                <><Loader2 size={14} className="animate-spin" />Analyzing...</>
              ) : (
                <><Sparkles size={14} />Run AI Analysis</>
              )}
            </button>
          </div>
        </div>

        {hasAnalyzed && (
          <div className="space-y-5 fade-in">
            {/* Score overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div
                className="rounded-xl border p-6 flex flex-col items-center justify-center text-center"
                style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
              >
                <div className="relative w-24 h-24 mb-3">
                  <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90">
                    <circle cx="48" cy="48" r="40" fill="none" stroke="var(--muted)" strokeWidth="8" />
                    <circle
                      cx="48" cy="48" r="40"
                      fill="none"
                      stroke={analysis.overallScore >= 75 ? 'var(--positive)' : analysis.overallScore >= 50 ? 'var(--warning)' : 'var(--negative)'}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={2 * Math.PI * 40 * (1 - analysis.overallScore / 100)}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold">{analysis.overallScore}</span>
                    <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>/100</span>
                  </div>
                </div>
                <p className="font-semibold">{analysis.readinessLevel}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>Career Readiness Score</p>
              </div>

              <div className="md:col-span-2 rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2 mb-4">
                  <Target size={16} style={{ color: 'var(--accent)' }} />
                  <h3 className="text-sm font-semibold">Target: {analysis.targetRole}</h3>
                  <span
                    className="ml-auto text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: 'rgba(129,140,248,0.1)', color: 'var(--accent)' }}
                  >
                    ~{analysis.timelineMonths} months to ready
                  </span>
                </div>
                <div className="space-y-2.5">
                  {analysis.categories.map(cat => (
                    <div key={cat.name} className="flex items-center gap-3">
                      <span className="text-xs w-32 shrink-0" style={{ color: 'var(--muted-foreground)' }}>{cat.name}</span>
                      <div className="flex-1 progress-bar">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${cat.score}%`, background: statusColor[cat.status].text }}
                        />
                      </div>
                      <span className="text-xs font-mono w-8 text-right" style={{ color: statusColor[cat.status].text }}>
                        {cat.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Strengths & Gaps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 size={15} style={{ color: 'var(--positive)' }} />
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--positive)' }}>Strengths</h3>
                </div>
                <ul className="space-y-2">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ background: 'var(--positive)' }} />
                      <span style={{ color: 'var(--muted-foreground)' }}>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle size={15} style={{ color: 'var(--negative)' }} />
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--negative)' }}>Skill Gaps</h3>
                </div>
                <ul className="space-y-2">
                  {analysis.gaps.map((g, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" style={{ background: 'var(--negative)' }} />
                      <span style={{ color: 'var(--muted-foreground)' }}>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recommendations */}
            <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={15} style={{ color: 'var(--accent)' }} />
                <h3 className="text-sm font-semibold">AI Recommendations</h3>
              </div>
              <div className="space-y-3">
                {analysis.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                      style={{ background: 'rgba(129,140,248,0.1)', color: 'var(--accent)' }}
                    >
                      {i + 1}
                    </span>
                    <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
