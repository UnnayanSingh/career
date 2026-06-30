'use client';
import React, { useEffect, useState, useRef } from 'react';
import { Upload, Cpu, MessageSquare, Map, BookOpen, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';

const iconMap: Record<string, React.ElementType> = {
  analysis: Cpu,
  upload: Upload,
  chat: MessageSquare,
  roadmap: Map,
  learning: BookOpen,
  alert: AlertTriangle,
  job_application: CheckCircle2,
};

const colorMap: Record<string, string> = {
  analysis: 'var(--positive)',
  upload: 'var(--accent)',
  chat: 'var(--warning)',
  roadmap: 'var(--info)',
  learning: 'var(--positive)',
  alert: 'var(--negative)',
  job_application: 'var(--warning)',
};

interface Activity {
  id: string;
  activity_type: string;
  title: string;
  detail: string;
  created_at: string;
}

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays} days ago`;
}

export default function RecentActivityFeed() {
  const { user } = useAuth();
  const supabase = createClient();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchActivities = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('activities')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(7);
        if (error) {
          console.log('Activities fetch error:', error.message);
          return;
        }
        setActivities(data || []);
      } finally {
        setIsLoading(false);
      }
    };

    fetchActivities();

    // Real-time subscription for activities table
    channelRef.current = supabase
      .channel(`activities_feed_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activities',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setActivities((current) => {
            const newActivity = payload.new as Activity;
            // Prepend new activity and keep max 7
            return [newActivity, ...current].slice(0, 7);
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'activities',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setActivities((current) =>
            current.filter((a) => a.id !== (payload.old as Activity).id)
          );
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

  return (
    <div
      className="rounded-xl border p-5"
      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold">Recent Activity</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>Your latest actions and AI outputs</p>
        </div>
        <span className="section-label">{activities?.length} events</span>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 size={20} className="animate-spin" style={{ color: 'var(--muted-foreground)' }} />
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>No activity yet. Start by uploading your resume!</p>
        </div>
      ) : (
        <div className="relative">
          <div
            className="absolute left-4 top-2 bottom-2 w-px"
            style={{ background: 'var(--border)' }}
          />
          <div className="space-y-0">
            {activities?.map((activity) => {
              const ActivityIcon = iconMap[activity.activity_type] || CheckCircle2;
              const color = colorMap[activity.activity_type] || 'var(--muted-foreground)';
              return (
                <div key={activity?.id} className="flex gap-4 pb-4 last:pb-0 group">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 relative z-10 border-2 transition-all duration-150 group-hover:scale-110"
                    style={{
                      background: 'var(--card)',
                      borderColor: color,
                      boxShadow: `0 0 0 3px var(--background)`,
                    }}
                  >
                    <ActivityIcon size={14} style={{ color }} />
                  </div>
                  <div
                    className="flex-1 flex items-start justify-between gap-4 py-1 px-3 rounded-lg transition-colors duration-150 group-hover:bg-muted cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium">{activity?.title}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{activity?.detail}</p>
                    </div>
                    <span className="text-xs shrink-0 mt-0.5 font-mono" style={{ color: 'var(--muted-foreground)' }}>
                      {timeAgo(activity.created_at)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}