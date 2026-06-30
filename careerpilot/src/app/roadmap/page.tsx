'use client';
import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useChat } from '@/lib/hooks/useChat';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { Sparkles, Loader2, CheckCircle2, Circle, Clock, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';

function repairTruncatedJson(str: string): string {
  // Close any open string by appending a quote if the last non-whitespace char is not a closing quote
  let s = str.trimEnd();
  // Count open braces and brackets
  let openBraces = 0;
  let openBrackets = 0;
  let inString = false;
  let escape = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (escape) { escape = false; continue; }
    if (ch === '\\' && inString) { escape = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (!inString) {
      if (ch === '{') openBraces++;
      else if (ch === '}') openBraces--;
      else if (ch === '[') openBrackets++;
      else if (ch === ']') openBrackets--;
    }
  }
  // If we're still inside a string, close it
  if (inString) s += '"';
  // Close open arrays and objects
  while (openBrackets > 0) { s += ']'; openBrackets--; }
  while (openBraces > 0) { s += '}'; openBraces--; }
  return s;
}

interface RoadmapStep {
  id: string;
  week: number;
  title: string;
  description: string;
  resources: string[];
  estimatedHours: number;
  priority: 'critical' | 'high' | 'medium';
  completed: boolean;
}

interface Roadmap {
  title: string;
  totalWeeks: number;
  totalHours: number;
  steps: RoadmapStep[];
}

const defaultRoadmap: Roadmap = {
  title: 'Full-Stack Developer -> Senior SWE',
  totalWeeks: 16,
  totalHours: 178,
  steps: [
    { id: 'step-1', week: 1, title: 'TypeScript Fundamentals', description: 'Master TypeScript types, interfaces, generics, and advanced patterns. Migrate one existing project.', resources: ['TypeScript Deep Dive (free book)', 'Matt Pocock TypeScript Course', 'Official TypeScript Handbook'], estimatedHours: 20, priority: 'critical', completed: true },
    { id: 'step-2', week: 2, title: 'Docker & Containerization', description: 'Learn Docker fundamentals, write Dockerfiles, use docker-compose for multi-service apps.', resources: ['Docker Mastery — Bret Fisher (Udemy)', 'Play with Docker (free labs)', 'Docker official docs'], estimatedHours: 15, priority: 'critical', completed: true },
    { id: 'step-3', week: 3, title: 'AWS Cloud Practitioner', description: 'Understand core AWS services: EC2, S3, RDS, Lambda, IAM. Prepare for CCP certification.', resources: ['AWS CCP — Stephane Maarek (Udemy)', 'AWS Free Tier account', 'AWS Skill Builder (free)'], estimatedHours: 30, priority: 'critical', completed: false },
    { id: 'step-4', week: 5, title: 'Kubernetes Basics', description: 'Deploy containerized apps with K8s. Learn pods, deployments, services, and ingress.', resources: ['Kubernetes for Developers — KodeKloud', 'Minikube local setup', 'K8s official tutorials'], estimatedHours: 25, priority: 'high', completed: false },
    { id: 'step-5', week: 7, title: 'System Design Fundamentals', description: 'Study distributed systems, CAP theorem, load balancing, caching, and database sharding.', resources: ['Designing Data-Intensive Applications (book)', 'System Design Primer (GitHub)', 'ByteByteGo newsletter'], estimatedHours: 35, priority: 'high', completed: false },
    { id: 'step-6', week: 10, title: 'GraphQL & Apollo', description: 'Build GraphQL APIs with Apollo Server. Integrate with React frontend using Apollo Client.', resources: ['Full Stack Open — GraphQL chapter (free)', 'Apollo GraphQL docs', 'How to GraphQL (free)'], estimatedHours: 15, priority: 'high', completed: false },
    { id: 'step-7', week: 12, title: 'Redis & Caching Strategies', description: 'Implement caching with Redis. Learn pub/sub, session storage, and rate limiting patterns.', resources: ['Redis University RU101 (free)', 'Redis docs', 'Build a cache layer project'], estimatedHours: 10, priority: 'medium', completed: false },
    { id: 'step-8', week: 14, title: 'CI/CD Pipeline Setup', description: 'Set up GitHub Actions for automated testing, building, and deployment to AWS/Vercel.', resources: ['GitHub Actions docs', 'CI/CD with GitHub Actions course', 'Build pipeline for portfolio project'], estimatedHours: 12, priority: 'medium', completed: false },
    { id: 'step-9', week: 16, title: 'Portfolio & Job Applications', description: 'Polish GitHub profile, update resume with new skills, apply to 10 target companies.', resources: ['GitHub profile README guide', 'Resume review checklist', 'LinkedIn optimization guide'], estimatedHours: 16, priority: 'high', completed: false },
  ],
};

const priorityColor = {
  critical: { text: 'var(--negative)', bg: 'var(--negative-bg)' },
  high: { text: 'var(--warning)', bg: 'var(--warning-bg)' },
  medium: { text: 'var(--info)', bg: 'var(--info-bg)' },
};

export default function RoadmapPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [targetRole, setTargetRole] = useState('Senior Software Engineer');
  const [currentSkills, setCurrentSkills] = useState('React, Node.js, Python, SQL');
  const [timeframe, setTimeframe] = useState('4');
  const [isGenerating, setIsGenerating] = useState(false);
  const [roadmap, setRoadmap] = useState<Roadmap>(defaultRoadmap);
  const [hasRoadmap, setHasRoadmap] = useState(true);
  const [expandedStep, setExpandedStep] = useState<string | null>('step-3');
  const [steps, setSteps] = useState<RoadmapStep[]>(defaultRoadmap.steps);

  const { response, isLoading, error, sendMessage } = useChat('OPEN_AI', 'gpt-4o', false);

  useEffect(() => {
    if (error) toast.error(error.message);
  }, [error]);

  useEffect(() => {
    if (response && !isLoading && isGenerating) {
      try {
        let cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
        // Attempt to repair truncated JSON by closing open structures
        cleaned = repairTruncatedJson(cleaned);
        const parsed = JSON.parse(cleaned) as Roadmap;
        const stepsWithCompletion = parsed.steps.map((s, i) => ({ ...s, id: `step-${i + 1}`, completed: false }));
        setRoadmap({ ...parsed, steps: stepsWithCompletion });
        setSteps(stepsWithCompletion);
        setHasRoadmap(true);
        setIsGenerating(false);

        // Log roadmap activity to Supabase
        if (user) {
          supabase.from('activities').insert({
            user_id: user.id,
            activity_type: 'roadmap',
            title: 'Learning roadmap generated',
            detail: `${parsed.title} · ${parsed.totalWeeks} weeks · ${parsed.totalHours}h`,
          }).then(({ error: actErr }) => {
            if (actErr) console.log('Activity log error:', actErr.message);
          });
        }
      } catch {
        setIsGenerating(false);
        toast.error('Failed to generate roadmap. Please try again.');
      }
    }
  }, [response, isLoading, isGenerating]);

  const handleGenerate = () => {
    if (!targetRole.trim()) return;
    setIsGenerating(true);
    setHasRoadmap(false);

    const prompt = `Create a detailed learning roadmap for someone with skills in ${currentSkills} who wants to become a ${targetRole} in ${timeframe} months.

Return ONLY valid JSON with this structure:
{
  "title": "<current role> -> ${targetRole}",
  "totalWeeks": <number>,
  "totalHours": <number>,
  "steps": [
    {
      "week": <week number when to start>,
      "title": "<skill/topic>",
      "description": "<2-3 sentence description of what to learn>",
      "resources": ["<resource 1>", "<resource 2>", "<resource 3>"],
      "estimatedHours": <number>,
      "priority": "<critical|high|medium>"
    }
  ]
}

Include 8-10 steps covering the most important skills. Return ONLY the JSON.`;

    sendMessage([
      { role: 'system', content: 'You are a career roadmap generator. Always respond with valid JSON only.' },
      { role: 'user', content: prompt },
    ], { temperature: 0.4, max_tokens: 4000 });
  };

  const toggleStep = (stepId: string) => {
    setSteps(prev => prev.map(s => s.id === stepId ? { ...s, completed: !s.completed } : s));
  };

  const completedCount = steps.filter(s => s.completed).length;
  const progressPct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  return (
    <AppLayout activePath="/roadmap">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Learning Roadmap</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
            AI-generated personalized learning path to your target role
          </p>
        </div>

        {/* Generator */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold mb-4">Generate New Roadmap</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Target Role</label>
              <input value={targetRole} onChange={e => setTargetRole(e.target.value)} className="input-base text-sm" placeholder="e.g. Senior SWE" suppressHydrationWarning />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Current Skills</label>
              <input value={currentSkills} onChange={e => setCurrentSkills(e.target.value)} className="input-base text-sm" placeholder="e.g. React, Python" suppressHydrationWarning />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Timeframe</label>
              <select value={timeframe} onChange={e => setTimeframe(e.target.value)} className="input-base text-sm" suppressHydrationWarning>
                {['1', '2', '3', '4', '6', '9', '12'].map(m => <option key={m} value={m}>{m} months</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <button onClick={handleGenerate} disabled={isGenerating || isLoading} className="btn-primary">
              {isGenerating || isLoading ? <><Loader2 size={14} className="animate-spin" />Generating...</> : <><Sparkles size={14} />Generate Roadmap</>}
            </button>
          </div>
        </div>

        {hasRoadmap && (
          <div className="space-y-4 fade-in">
            {/* Progress header */}
            <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{roadmap.title}</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                    {roadmap.totalWeeks} weeks · {roadmap.totalHours} hours total
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold" style={{ color: 'var(--primary)' }}>{progressPct}%</p>
                  <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{completedCount}/{steps.length} complete</p>
                </div>
              </div>
              <div className="progress-bar" style={{ height: '8px' }}>
                <div className="progress-bar-fill" style={{ width: `${progressPct}%`, background: 'var(--primary)' }} />
              </div>
            </div>

            {/* Steps */}
            <div className="space-y-3">
              {steps.map((step, idx) => {
                const isExpanded = expandedStep === step.id;
                const colors = priorityColor[step.priority];
                return (
                  <div
                    key={step.id}
                    className="rounded-xl border overflow-hidden"
                    style={{ background: 'var(--card)', borderColor: step.completed ? 'rgba(110,231,183,0.3)' : 'var(--border)' }}
                  >
                    <div className="flex items-center gap-4 p-4">
                      <button onClick={() => toggleStep(step.id)} className="shrink-0">
                        {step.completed
                          ? <CheckCircle2 size={20} style={{ color: 'var(--positive)' }} />
                          : <Circle size={20} style={{ color: 'var(--muted-foreground)' }} />
                        }
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono" style={{ color: 'var(--muted-foreground)' }}>Week {step.week}</span>
                          <span
                            className="text-xs px-1.5 py-0.5 rounded capitalize font-medium"
                            style={{ background: colors.bg, color: colors.text }}
                          >
                            {step.priority}
                          </span>
                        </div>
                        <p className={`text-sm font-medium mt-0.5 ${step.completed ? 'line-through' : ''}`}
                          style={{ color: step.completed ? 'var(--muted-foreground)' : 'var(--foreground)' }}>
                          {step.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="hidden sm:flex items-center gap-1 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                          <Clock size={12} />
                          {step.estimatedHours}h
                        </div>
                        <button onClick={() => setExpandedStep(isExpanded ? null : step.id)} className="btn-ghost p-1">
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </div>
                    </div>
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-0 border-t" style={{ borderColor: 'var(--border)', background: 'rgba(0,0,0,0.1)' }}>
                        <p className="text-sm mt-3 mb-3" style={{ color: 'var(--muted-foreground)' }}>{step.description}</p>
                        <div>
                          <p className="text-xs font-semibold mb-2" style={{ color: 'var(--accent)' }}>Resources</p>
                          <ul className="space-y-1.5">
                            {step.resources.map((r, i) => (
                              <li key={i} className="flex items-center gap-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                                <BookOpen size={11} style={{ color: 'var(--accent)' }} />
                                {r}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
