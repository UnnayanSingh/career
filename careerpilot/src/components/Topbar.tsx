'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Bell, ChevronDown, User, Settings, LogOut, Sparkles, Upload, Cpu, MessageSquare, Map, CheckCircle2, AlertTriangle, BookOpen } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import Icon from '@/components/ui/AppIcon';


interface Notification {
  id: string;
  activity_type: string;
  title: string;
  detail: string;
  created_at: string;
  read: boolean;
}

const typeIcon: Record<string, React.ElementType> = {
  analysis: Cpu,
  upload: Upload,
  chat: MessageSquare,
  roadmap: Map,
  learning: BookOpen,
  alert: AlertTriangle,
  job_application: CheckCircle2,
};

const typeColor: Record<string, string> = {
  analysis: 'var(--positive)',
  upload: 'var(--accent)',
  chat: 'var(--warning)',
  roadmap: 'var(--info)',
  learning: 'var(--positive)',
  alert: 'var(--negative)',
  job_application: 'var(--warning)',
};

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

export default function Topbar() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const supabase = createClient();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!user) return;
    setUserEmail(user.email || '');
    const fetchProfile = async () => {
      const { data } = await supabase
        .from('user_profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();
      if (data?.full_name) {
        setDisplayName(data.full_name);
      } else {
        setDisplayName(user.email?.split('@')[0] || 'User');
      }
    };
    fetchProfile();
  }, [user]);

  // Fetch recent activities as notifications
  useEffect(() => {
    if (!user) return;

    const fetchNotifications = async () => {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);
      if (!error && data) {
        setNotifications(data.map((n) => ({ ...n, read: false })));
      }
    };

    fetchNotifications();

    // Real-time: prepend new activities as they arrive
    channelRef.current = supabase
      .channel(`topbar_notifs_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activities',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newNotif = { ...(payload.new as Notification), read: false };
          setNotifications((prev) => [newNotif, ...prev].slice(0, 10));
          // Remove from readIds if somehow present
          setReadIds((prev) => {
            const next = new Set(prev);
            next.delete(newNotif.id);
            return next;
          });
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

  const unreadCount = notifications.filter((n) => !readIds.has(n.id)).length;

  const handleMarkAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  const handleNotifClick = (id: string) => {
    setReadIds((prev) => new Set([...prev, id]));
  };

  const initials = displayName
    ? displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : (user?.email?.[0] || 'U').toUpperCase();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.push('/sign-up-login');
      router.refresh();
    } catch (err) {
      console.log('Sign out error:', err);
    }
  };

  return (
    <header
      className="shrink-0 flex items-center justify-between px-6 border-b relative z-10"
      style={{ height: 'var(--topbar-height)', background: 'var(--card)', borderColor: 'var(--border)' }}
    >
      {/* Search */}
      <div className="relative flex-1 max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
        <input
          type="text"
          placeholder="Search resumes, skills, roadmaps..."
          className="input-base pl-9 pr-4 py-2 text-sm"
          style={{ height: '36px' }}
          suppressHydrationWarning
        />
        <span
          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono px-1.5 py-0.5 rounded border"
          style={{ color: 'var(--muted-foreground)', borderColor: 'var(--border)', fontSize: '10px' }}
        >
          ⌘K
        </span>
      </div>
      <div className="flex items-center gap-2 ml-4">
        {/* AI Badge */}
        <div
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold pulse-glow"
          style={{ background: 'rgba(110, 231, 183, 0.08)', borderColor: 'rgba(110, 231, 183, 0.2)', color: 'var(--primary)' }}
        >
          <Sparkles size={12} />
          AI Active
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            suppressHydrationWarning
            onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
            className="btn-ghost relative p-2 rounded-lg"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span
                className="absolute top-1 right-1 w-2 h-2 rounded-full border-2"
                style={{ background: 'var(--negative)', borderColor: 'var(--card)' }}
              />
            )}
          </button>

          {notifOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-80 rounded-xl border shadow-xl fade-in overflow-hidden"
              style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <span className="text-sm font-600 font-semibold">Notifications</span>
                {unreadCount > 0 && (
                  <span className="badge-info text-xs">{unreadCount} new</span>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <Bell size={24} className="mx-auto mb-2 opacity-30" />
                    <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No notifications yet</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>Upload a resume or generate a roadmap to get started</p>
                  </div>
                ) : (
                  notifications.map((n) => {
                    const Icon = typeIcon[n.activity_type] || Bell;
                    const color = typeColor[n.activity_type] || 'var(--muted-foreground)';
                    const isRead = readIds.has(n.id);
                    return (
                      <div
                        key={n.id}
                        onClick={() => handleNotifClick(n.id)}
                        className="px-4 py-3 border-b last:border-b-0 hover:bg-muted cursor-pointer transition-colors"
                        style={{
                          borderColor: 'var(--border)',
                          background: isRead ? 'transparent' : 'rgba(110,231,183,0.04)',
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                            style={{ background: `${color}18` }}
                          >
                            <Icon size={13} style={{ color }} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium leading-tight">{n.title}</p>
                              <span className="text-xs shrink-0 mt-0.5 font-mono" style={{ color: 'var(--muted-foreground)' }}>
                                {timeAgo(n.created_at)}
                              </span>
                            </div>
                            {n.detail && (
                              <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--muted-foreground)' }}>{n.detail}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              {notifications.length > 0 && (
                <div className="px-4 py-2.5 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button
                    suppressHydrationWarning
                    onClick={handleMarkAllRead}
                    className="text-xs font-medium w-full text-center"
                    style={{ color: 'var(--primary)' }}
                  >
                    Mark all as read
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            suppressHydrationWarning
            onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
            className="topbar-profile-btn flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all duration-150"
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: 'var(--primary-foreground)' }}
            >
              {initials}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold leading-tight">{displayName || 'Loading...'}</p>
              <p className="text-xs leading-tight" style={{ color: 'var(--muted-foreground)' }}>{userEmail}</p>
            </div>
            <ChevronDown size={14} style={{ color: 'var(--muted-foreground)' }} />
          </button>

          {profileOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-52 rounded-xl border shadow-xl fade-in overflow-hidden"
              style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
            >
              <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                <p className="text-sm font-semibold">{displayName}</p>
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{userEmail}</p>
              </div>
              {[
                { icon: User, label: 'View Profile', href: '/profile' },
                { icon: Settings, label: 'Settings', href: '/settings' },
              ]?.map((item) => (
                <Link
                  key={`profile-menu-${item?.label}`}
                  href={item?.href}
                  className="topbar-menu-item flex items-center gap-3 px-4 py-2.5 text-sm transition-colors"
                >
                  <item.icon size={15} />
                  {item?.label}
                </Link>
              ))}
              <div className="border-t" style={{ borderColor: 'var(--border)' }}>
                <button
                  onClick={handleSignOut}
                  className="topbar-logout-btn flex items-center gap-3 px-4 py-2.5 text-sm w-full transition-colors"
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}