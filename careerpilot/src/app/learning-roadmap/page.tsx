'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import AppLayout from '@/components/AppLayout';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Map,
  Trophy,
  Flame,
  Target,
  ArrowRight,
  Calendar,
  Zap,
  Star,
} from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


interface Resource {
  title: string;
  url?: string;
  type: 'course' | 'book' | 'docs' | 'project' | 'article';
}

interface RoadmapStep {
  id: string;
  week: number;
  weekEnd?: number;
  title: string;
  description: string;
  resources: Resource[];
  estimatedHours: number;
  priority: 'critical' | 'high' | 'medium';
  completed: boolean;
  skills: string[];
}

const priorityConfig = {
  critical: { label: 'Critical', text: 'var(--negative)', bg: 'var(--negative-bg)' },
  high: { label: 'High', text: 'var(--warning)', bg: 'var(--warning-bg)' },
  medium: { label: 'Medium', text: 'var(--info)', bg: 'var(--info-bg)' },
};

const resourceTypeIcon: Record<Resource['type'], React.ElementType> = {
  course: Zap,
  book: BookOpen,
  docs: ExternalLink,
  project: Target,
  article: Star,
};

const defaultSteps: RoadmapStep[] = [
  {
    id: 'step-1',
    week: 1,
    weekEnd: 1,
    title: 'TypeScript Fundamentals',
    description:
      'Master TypeScript types, interfaces, generics, and advanced patterns. Migrate one existing project to TypeScript to solidify understanding.',
    resources: [
      { title: 'TypeScript Deep Dive (free book)', type: 'book' },
      { title: 'Matt Pocock TypeScript Course', url: 'https://www.totaltypescript.com', type: 'course' },
      { title: 'Official TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/', type: 'docs' },
    ],
    estimatedHours: 20,
    priority: 'critical',
    completed: true,
    skills: ['TypeScript', 'Type Safety', 'Generics'],
  },
  {
    id: 'step-2',
    week: 2,
    weekEnd: 2,
    title: 'Docker & Containerization',
    description:
      'Learn Docker fundamentals, write Dockerfiles, and use docker-compose for multi-service apps. Deploy a containerized Node.js app.',
    resources: [
      { title: 'Docker Mastery — Bret Fisher', url: 'https://www.udemy.com/course/docker-mastery/', type: 'course' },
      { title: 'Play with Docker (free labs)', url: 'https://labs.play-with-docker.com', type: 'project' },
      { title: 'Docker official docs', url: 'https://docs.docker.com', type: 'docs' },
    ],
    estimatedHours: 15,
    priority: 'critical',
    completed: true,
    skills: ['Docker', 'Containers', 'docker-compose'],
  },
  {
    id: 'step-3',
    week: 3,
    weekEnd: 5,
    title: 'AWS Cloud Practitioner',
    description:
      'Understand core AWS services: EC2, S3, RDS, Lambda, IAM. Prepare for the CCP certification exam with hands-on labs.',
    resources: [
      { title: 'AWS CCP — Stephane Maarek', url: 'https://www.udemy.com/course/aws-certified-cloud-practitioner-new/', type: 'course' },
      { title: 'AWS Free Tier account', url: 'https://aws.amazon.com/free/', type: 'project' },
      { title: 'AWS Skill Builder (free)', url: 'https://skillbuilder.aws', type: 'docs' },
    ],
    estimatedHours: 30,
    priority: 'critical',
    completed: false,
    skills: ['AWS', 'Cloud', 'EC2', 'S3', 'Lambda'],
  },
  {
    id: 'step-4',
    week: 5,
    weekEnd: 7,
    title: 'Kubernetes Basics',
    description:
      'Deploy containerized apps with K8s. Learn pods, deployments, services, and ingress controllers. Set up a local cluster with Minikube.',
    resources: [
      { title: 'Kubernetes for Developers — KodeKloud', url: 'https://kodekloud.com', type: 'course' },
      { title: 'Minikube local setup', url: 'https://minikube.sigs.k8s.io/docs/start/', type: 'docs' },
      { title: 'K8s official tutorials', url: 'https://kubernetes.io/docs/tutorials/', type: 'docs' },
    ],
    estimatedHours: 25,
    priority: 'high',
    completed: false,
    skills: ['Kubernetes', 'K8s', 'Pods', 'Deployments'],
  },
  {
    id: 'step-5',
    week: 7,
    weekEnd: 10,
    title: 'System Design Fundamentals',
    description:
      'Study distributed systems, CAP theorem, load balancing, caching strategies, and database sharding. Practice designing real-world systems.',
    resources: [
      { title: 'Designing Data-Intensive Applications', type: 'book' },
      { title: 'System Design Primer (GitHub)', url: 'https://github.com/donnemartin/system-design-primer', type: 'article' },
      { title: 'ByteByteGo newsletter', url: 'https://bytebytego.com', type: 'article' },
    ],
    estimatedHours: 35,
    priority: 'high',
    completed: false,
    skills: ['System Design', 'Distributed Systems', 'Scalability'],
  },
  {
    id: 'step-6',
    week: 10,
    weekEnd: 12,
    title: 'GraphQL & Apollo',
    description:
      'Build GraphQL APIs with Apollo Server. Integrate with React frontend using Apollo Client. Implement subscriptions for real-time data.',
    resources: [
      { title: 'Full Stack Open — GraphQL chapter', url: 'https://fullstackopen.com/en/part8', type: 'course' },
      { title: 'Apollo GraphQL docs', url: 'https://www.apollographql.com/docs/', type: 'docs' },
      { title: 'How to GraphQL (free)', url: 'https://www.howtographql.com', type: 'course' },
    ],
    estimatedHours: 15,
    priority: 'high',
    completed: false,
    skills: ['GraphQL', 'Apollo', 'API Design'],
  },
  {
    id: 'step-7',
    week: 12,
    weekEnd: 13,
    title: 'Redis & Caching Strategies',
    description:
      'Implement caching with Redis. Learn pub/sub messaging, session storage, and rate limiting patterns for production-grade apps.',
    resources: [
      { title: 'Redis University RU101 (free)', url: 'https://university.redis.com/courses/ru101/', type: 'course' },
      { title: 'Redis docs', url: 'https://redis.io/docs/', type: 'docs' },
      { title: 'Build a cache layer project', type: 'project' },
    ],
    estimatedHours: 10,
    priority: 'medium',
    completed: false,
    skills: ['Redis', 'Caching', 'Pub/Sub'],
  },
  {
    id: 'step-8',
    week: 14,
    weekEnd: 15,
    title: 'CI/CD Pipeline Setup',
    description:
      'Set up GitHub Actions for automated testing, building, and deployment to AWS or Vercel. Implement branch protection and code review workflows.',
    resources: [
      { title: 'GitHub Actions docs', url: 'https://docs.github.com/en/actions', type: 'docs' },
      { title: 'CI/CD with GitHub Actions course', type: 'course' },
      { title: 'Build pipeline for portfolio project', type: 'project' },
    ],
    estimatedHours: 12,
    priority: 'medium',
    completed: false,
    skills: ['CI/CD', 'GitHub Actions', 'DevOps'],
  },
  {
    id: 'step-9',
    week: 16,
    weekEnd: 16,
    title: 'Portfolio & Job Applications',
    description:
      'Polish GitHub profile, update resume with new skills, and apply to 10 target companies. Prepare tailored cover letters for each role.',
    resources: [
      { title: 'GitHub profile README guide', url: 'https://github.com/abhisheknaiidu/awesome-github-profile-readme', type: 'article' },
      { title: 'Resume review checklist', type: 'article' },
      { title: 'LinkedIn optimization guide', type: 'article' },
    ],
    estimatedHours: 16,
    priority: 'high',
    completed: false,
    skills: ['Portfolio', 'Resume', 'Job Search'],
  },
];

const roadmapMeta = {
  title: 'Full-Stack Developer -> Senior SWE',
  totalWeeks: 16,
  totalHours: 178,
};

export default function LearningRoadmapPage() {
  const [steps, setSteps] = useState<RoadmapStep[]>(defaultSteps);
  const [expandedStep, setExpandedStep] = useState<string | null>('step-3');

  const completedCount = steps.filter((s) => s.completed).length;
  const progressPct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;
  const totalHoursCompleted = steps.filter((s) => s.completed).reduce((acc, s) => acc + s.estimatedHours, 0);
  const currentStep = steps.find((s) => !s.completed);

  const toggleStep = (stepId: string) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, completed: !s.completed } : s))
    );
  };

  return (
    <AppLayout activePath="/roadmap">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Map size={18} style={{ color: 'var(--accent)' }} />
              <h1 className="text-2xl font-bold">Learning Roadmap</h1>
            </div>
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
              Your personalized path to{' '}
              <span className="font-semibold" style={{ color: 'var(--foreground)' }}>
                Senior Software Engineer
              </span>
            </p>
          </div>
          <Link
            href="/roadmap"
            className="btn-primary shrink-0 flex items-center gap-2 text-sm"
          >
            <Zap size={14} />
            Generate New
          </Link>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard
            icon={Trophy}
            label="Progress"
            value={`${progressPct}%`}
            sub={`${completedCount} of ${steps.length} steps`}
            color="var(--accent)"
            colorBg="rgba(129,140,248,0.08)"
          />
          <StatCard
            icon={Clock}
            label="Hours Done"
            value={`${totalHoursCompleted}h`}
            sub={`of ${roadmapMeta.totalHours}h total`}
            color="var(--positive)"
            colorBg="var(--positive-bg)"
          />
          <StatCard
            icon={Calendar}
            label="Timeline"
            value={`${roadmapMeta.totalWeeks} wks`}
            sub="estimated duration"
            color="var(--warning)"
            colorBg="var(--warning-bg)"
          />
          <StatCard
            icon={Flame}
            label="Up Next"
            value={currentStep ? `Wk ${currentStep.week}` : 'Done!'}
            sub={currentStep?.title ?? 'All complete'}
            color="var(--negative)"
            colorBg="var(--negative-bg)"
          />
        </div>

        {/* Progress bar card */}
        <div
          className="rounded-xl border p-5"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-sm">{roadmapMeta.title}</h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                {roadmapMeta.totalWeeks} weeks · {roadmapMeta.totalHours} total hours
              </p>
            </div>
            <span
              className="text-3xl font-extrabold tabular-nums"
              style={{ color: 'var(--accent)' }}
            >
              {progressPct}%
            </span>
          </div>
          <div className="progress-bar" style={{ height: '10px' }}>
            <div
              className="progress-bar-fill transition-all duration-500"
              style={{ width: `${progressPct}%`, background: 'var(--accent)' }}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              {completedCount} steps completed
            </p>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
              {steps.length - completedCount} remaining
            </p>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {steps.map((step) => {
            const isExpanded = expandedStep === step.id;
            const pCfg = priorityConfig[step.priority];
            const isCurrent = currentStep?.id === step.id;

            return (
              <div
                key={step.id}
                className="rounded-xl border overflow-hidden transition-all duration-200"
                style={{
                  background: 'var(--card)',
                  borderColor: step.completed
                    ? 'rgba(110,231,183,0.3)'
                    : isCurrent
                    ? 'rgba(129,140,248,0.4)'
                    : 'var(--border)',
                  boxShadow: isCurrent ? '0 0 0 1px rgba(129,140,248,0.2)' : undefined,
                }}
              >
                {/* Step header */}
                <div className="flex items-center gap-3 p-4">
                  {/* Completion toggle */}
                  <button
                    onClick={() => toggleStep(step.id)}
                    className="shrink-0 transition-transform hover:scale-110"
                    aria-label={step.completed ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {step.completed ? (
                      <CheckCircle2 size={22} style={{ color: 'var(--positive)' }} />
                    ) : (
                      <Circle
                        size={22}
                        style={{
                          color: isCurrent ? 'var(--accent)' : 'var(--muted-foreground)',
                        }}
                      />
                    )}
                  </button>

                  {/* Step info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span
                        className="text-xs font-mono font-medium px-1.5 py-0.5 rounded"
                        style={{
                          background: 'rgba(129,140,248,0.1)',
                          color: 'var(--accent)',
                        }}
                      >
                        {step.weekEnd && step.weekEnd !== step.week
                          ? `Wk ${step.week}–${step.weekEnd}`
                          : `Week ${step.week}`}
                      </span>
                      <span
                        className="text-xs px-1.5 py-0.5 rounded capitalize font-medium"
                        style={{ background: pCfg.bg, color: pCfg.text }}
                      >
                        {pCfg.label}
                      </span>
                      {isCurrent && (
                        <span
                          className="text-xs px-1.5 py-0.5 rounded font-semibold"
                          style={{ background: 'rgba(129,140,248,0.15)', color: 'var(--accent)' }}
                        >
                          ▶ Current
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-sm font-semibold ${step.completed ? 'line-through' : ''}`}
                      style={{
                        color: step.completed ? 'var(--muted-foreground)' : 'var(--foreground)',
                      }}
                    >
                      {step.title}
                    </p>
                  </div>

                  {/* Right side */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div
                      className="hidden sm:flex items-center gap-1 text-xs"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      <Clock size={12} />
                      {step.estimatedHours}h
                    </div>
                    <button
                      onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                      className="btn-ghost p-1.5 rounded-lg"
                      aria-label={isExpanded ? 'Collapse' : 'Expand'}
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {/* Expanded content */}
                {isExpanded && (
                  <div
                    className="border-t px-4 pb-5 pt-4"
                    style={{ borderColor: 'var(--border)', background: 'rgba(0,0,0,0.08)' }}
                  >
                    {/* Description */}
                    <p className="text-sm mb-4 leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
                      {step.description}
                    </p>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {step.skills.map((skill) => (
                        <span
                          key={skill}
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{
                            background: 'rgba(129,140,248,0.1)',
                            color: 'var(--accent)',
                            border: '1px solid rgba(129,140,248,0.2)',
                          }}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Resources */}
                    <div>
                      <p
                        className="text-xs font-semibold uppercase tracking-wider mb-3"
                        style={{ color: 'var(--muted-foreground)' }}
                      >
                        Resources
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {step.resources.map((resource, i) => {
                          const RIcon = resourceTypeIcon[resource.type];
                          return (
                            <div
                              key={i}
                              className="flex items-start gap-2.5 p-3 rounded-lg border group"
                              style={{
                                background: 'var(--card)',
                                borderColor: 'var(--border)',
                              }}
                            >
                              <div
                                className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 mt-0.5"
                                style={{
                                  background: 'rgba(129,140,248,0.1)',
                                }}
                              >
                                <RIcon size={13} style={{ color: 'var(--accent)' }} />
                              </div>
                              <div className="flex-1 min-w-0">
                                {resource.url ? (
                                  <a
                                    href={resource.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-medium leading-snug flex items-start gap-1 group-hover:underline"
                                    style={{ color: 'var(--foreground)' }}
                                  >
                                    <span className="flex-1">{resource.title}</span>
                                    <ExternalLink
                                      size={10}
                                      className="shrink-0 mt-0.5 opacity-50"
                                      style={{ color: 'var(--accent)' }}
                                    />
                                  </a>
                                ) : (
                                  <p
                                    className="text-xs font-medium leading-snug"
                                    style={{ color: 'var(--foreground)' }}
                                  >
                                    {resource.title}
                                  </p>
                                )}
                                <p
                                  className="text-xs mt-0.5 capitalize"
                                  style={{ color: 'var(--muted-foreground)' }}
                                >
                                  {resource.type}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Timeline detail */}
                    <div
                      className="flex items-center gap-4 mt-4 pt-3 border-t text-xs"
                      style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
                    >
                      <span className="flex items-center gap-1">
                        <Calendar size={11} />
                        {step.weekEnd && step.weekEnd !== step.week
                          ? `Weeks ${step.week}–${step.weekEnd}`
                          : `Week ${step.week}`}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={11} />
                        {step.estimatedHours} hours estimated
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen size={11} />
                        {step.resources.length} resources
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div
          className="rounded-xl border p-5 flex items-center justify-between gap-4"
          style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div>
            <p className="text-sm font-semibold">Want a different roadmap?</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
              Generate a new AI-powered roadmap tailored to your target role and skills.
            </p>
          </div>
          <Link
            href="/roadmap"
            className="btn-primary shrink-0 flex items-center gap-2 text-sm"
          >
            Go to Generator
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  colorBg,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub: string;
  color: string;
  colorBg: string;
}) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
        style={{ background: colorBg }}
      >
        <Icon size={15} style={{ color }} />
      </div>
      <p className="text-xs font-medium mb-0.5" style={{ color: 'var(--muted-foreground)' }}>
        {label}
      </p>
      <p className="text-xl font-bold tabular-nums" style={{ color }}>
        {value}
      </p>
      <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--muted-foreground)' }}>
        {sub}
      </p>
    </div>
  );
}
