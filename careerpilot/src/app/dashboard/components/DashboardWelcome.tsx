'use client';
import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';

export default function DashboardWelcome() {
  const { user } = useAuth();
  const supabase = createClient();
  const [dateStr, setDateStr] = useState('');
  const [greeting, setGreeting] = useState('Good morning');
  const [displayName, setDisplayName] = useState('');

  useEffect(() => {
    const now = new Date();
    setDateStr(now?.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    const hour = now?.getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 17) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  useEffect(() => {
    if (!user) return;
    const fetchName = async () => {
      const { data } = await supabase?.from('user_profiles')?.select('full_name')?.eq('id', user?.id)?.single();
      if (data?.full_name) {
        setDisplayName(data?.full_name?.split(' ')?.[0]);
      } else {
        setDisplayName(user?.email?.split('@')?.[0] || 'there');
      }
    };
    fetchName();
  }, [user]);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="section-label">{dateStr}</span>
          <span
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: 'var(--positive-bg)', color: 'var(--positive)', border: '1px solid rgba(110,231,183,0.2)' }}
          >
            <Sparkles size={10} />
            AI Active
          </span>
        </div>
        <h1 className="text-2xl font-bold">
          {greeting}, <span className="text-gradient-primary">{displayName || '...'}</span> 👋
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
          Welcome to CareerPilot. Upload your resume to get started.
        </p>
      </div>
      <Link href="/resume" className="btn-primary shrink-0 self-start sm:self-auto">
        <Sparkles size={15} />
        Analyze Resume
        <ArrowRight size={14} />
      </Link>
    </div>
  );
}