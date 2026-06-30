'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import AppLogo from '@/components/ui/AppLogo';
import LoginForm from './LoginForm';
import SignUpForm from './SignUpForm';
import { TrendingUp, FileText, MessageSquare, Map, Shield } from 'lucide-react';

const features = [
  { id: 'feat-resume', icon: FileText, title: 'AI Resume Analyzer', desc: 'Get ATS scores, keyword gaps, and actionable improvements' },
  { id: 'feat-career', icon: TrendingUp, title: 'Career Readiness Score', desc: 'Know exactly how ready you are for your target role' },
  { id: 'feat-roadmap', icon: Map, title: 'Personalized Roadmap', desc: 'AI-generated learning paths with courses, books, and projects' },
  { id: 'feat-chat', icon: MessageSquare, title: 'AI Career Assistant', desc: 'Chat with an AI mentor for career guidance 24/7' },
];

export default function AuthPageClient() {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--background)' }}>
      {/* Left brand panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] xl:w-[520px] shrink-0 p-10 relative overflow-hidden"
        style={{ background: 'var(--card)', borderRight: '1px solid var(--border)' }}
      >
        {/* Background glow */}
        <div
          className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] rounded-full opacity-20 pointer-events-none"
          style={{ background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)', filter: 'blur(60px)' }}
        />
        <div
          className="absolute bottom-[-80px] right-[-80px] w-[300px] h-[300px] rounded-full opacity-15 pointer-events-none"
          style={{ background: 'radial-gradient(circle, var(--accent) 0%, transparent 70%)', filter: 'blur(50px)' }}
        />

        {/* Logo */}
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <AppLogo size={36} />
            <span className="text-xl font-bold tracking-tight text-gradient-primary">CareerPilot</span>
          </div>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            AI-Powered Career Intelligence Platform
          </p>
        </div>

        {/* Headline */}
        <div className="relative z-10 space-y-6">
          <div>
            <h1 className="text-3xl xl:text-4xl font-bold leading-tight mb-4">
              Land your dream job{' '}
              <span className="text-gradient-primary">faster with AI</span>
            </h1>
            <p style={{ color: 'var(--muted-foreground)', lineHeight: '1.7', fontSize: '15px' }}>
              CareerPilot analyzes your resume, identifies skill gaps, and creates a personalized roadmap to your target role — all powered by advanced AI.
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-4">
            {features.map((f) => (
              <div key={f.id} className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: 'rgba(110, 231, 183, 0.1)', border: '1px solid rgba(110, 231, 183, 0.2)' }}
                >
                  <f.icon size={16} style={{ color: 'var(--primary)' }} />
                </div>
                <div>
                  <p className="text-sm font-600 font-semibold mb-0.5">{f.title}</p>
                  <p className="text-xs" style={{ color: 'var(--muted-foreground)', lineHeight: '1.6' }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Trust badge */}
          <div
            className="flex items-center gap-2 px-4 py-3 rounded-xl border"
            style={{ background: 'rgba(129, 140, 248, 0.06)', borderColor: 'rgba(129, 140, 248, 0.2)' }}
          >
            <Shield size={16} style={{ color: 'var(--accent)' }} />
            <span className="text-xs font-medium" style={{ color: 'var(--muted-foreground)' }}>
              Trusted by <strong style={{ color: 'var(--foreground)' }}>12,400+</strong> students and professionals
            </span>
          </div>
        </div>

        {/* Bottom */}
        <div className="relative z-10">
          <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
            © 2026 CareerPilot Inc. · <Link href="#" className="hover:underline">Privacy</Link> · <Link href="#" className="hover:underline">Terms</Link>
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <AppLogo size={28} />
          <span className="text-lg font-bold text-gradient-primary">CareerPilot</span>
        </div>

        <div className="w-full max-w-[420px]">
          {/* Tabs */}
          <div
            className="flex rounded-xl p-1 mb-8"
            style={{ background: 'var(--muted)' }}
          >
            {(['login', 'signup'] as const).map((tab) => (
              <button
                key={`auth-tab-${tab}`}
                onClick={() => setActiveTab(tab)}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200"
                suppressHydrationWarning
                style={{
                  background: activeTab === tab ? 'var(--card)' : 'transparent',
                  color: activeTab === tab ? 'var(--foreground)' : 'var(--muted-foreground)',
                  boxShadow: activeTab === tab ? '0 1px 3px rgba(0,0,0,0.3)' : 'none',
                }}
              >
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Form */}
          {activeTab === 'login' ? (
            <LoginForm onSwitchToSignup={() => setActiveTab('signup')} />
          ) : (
            <SignUpForm onSwitchToLogin={() => setActiveTab('login')} />
          )}
        </div>
      </div>
    </div>
  );
}