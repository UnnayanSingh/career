'use client';
import React, { useState, useTransition, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppLogo from './ui/AppLogo';
import { LayoutDashboard, FileText, TrendingUp, History, MessageSquare, Map, Mic2, Settings, LogOut, ChevronLeft, ChevronRight, Briefcase, Loader2 } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
  group: string;
}

const navItems: NavItem[] = [
  { id: 'nav-dashboard', label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, group: 'main' },
  { id: 'nav-resume', label: 'Resume', href: '/resume', icon: FileText, badge: 1, group: 'main' },
  { id: 'nav-career', label: 'Career Analysis', href: '/career-analysis', icon: TrendingUp, group: 'main' },
  { id: 'nav-history', label: 'Resume History', href: '/resume-history', icon: History, group: 'main' },
  { id: 'nav-job-tracker', label: 'Job Tracker', href: '/job-tracker', icon: Briefcase, group: 'main' },
  { id: 'nav-ai', label: 'AI Assistant', href: '/ai-assistant', icon: MessageSquare, badge: 3, group: 'ai' },
  { id: 'nav-roadmap', label: 'Roadmap', href: '/roadmap', icon: Map, group: 'ai' },
  { id: 'nav-interview', label: 'Interview Prep', href: '/interview-prep', icon: Mic2, group: 'ai' },
];

const bottomItems: NavItem[] = [
  { id: 'nav-settings', label: 'Settings', href: '/settings', icon: Settings, group: 'bottom' },
];

interface SidebarProps {
  activePath: string;
}

export default function Sidebar({ activePath }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleNavClick = useCallback((href: string) => {
    if (href === activePath) return;
    setNavigatingTo(href);
    startTransition(() => {
      router.push(href);
    });
  }, [activePath, router]);

  // Clear loading state when navigation completes
  React.useEffect(() => {
    if (!isPending) {
      setNavigatingTo(null);
    }
  }, [isPending]);

  return (
    <aside
      className="sidebar-transition flex flex-col h-full border-r shrink-0 relative z-20"
      style={{
        width: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
        background: 'var(--card)',
        borderColor: 'var(--border)',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 border-b shrink-0"
        style={{ height: 'var(--topbar-height)', borderColor: 'var(--border)' }}
      >
        <div className="shrink-0">
          <AppLogo size={28} />
        </div>
        {!collapsed && (
          <span className="font-bold text-base tracking-tight text-gradient-primary truncate">
            CareerPilot
          </span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2">
        {/* Main group */}
        {!collapsed && (
          <p className="section-label px-3 mb-2">Workspace</p>
        )}
        <ul className="space-y-0.5 mb-4">
          {navItems.filter((i) => i.group === 'main').map((item) => (
            <SidebarItem
              key={item.id}
              item={item}
              activePath={activePath}
              collapsed={collapsed}
              isNavigating={navigatingTo === item.href}
              onNavigate={handleNavClick}
            />
          ))}
        </ul>

        {/* AI group */}
        {!collapsed && (
          <p className="section-label px-3 mb-2 mt-4">AI Tools</p>
        )}
        {collapsed && <div className="my-3 mx-2 border-t" style={{ borderColor: 'var(--border)' }} />}
        <ul className="space-y-0.5">
          {navItems.filter((i) => i.group === 'ai').map((item) => (
            <SidebarItem
              key={item.id}
              item={item}
              activePath={activePath}
              collapsed={collapsed}
              isNavigating={navigatingTo === item.href}
              onNavigate={handleNavClick}
            />
          ))}
        </ul>
      </nav>

      {/* Bottom */}
      <div className="border-t px-2 py-3 space-y-0.5" style={{ borderColor: 'var(--border)' }}>
        {bottomItems.map((item) => (
          <SidebarItem
            key={item.id}
            item={item}
            activePath={activePath}
            collapsed={collapsed}
            isNavigating={navigatingTo === item.href}
            onNavigate={handleNavClick}
          />
        ))}
        <button
          suppressHydrationWarning
          onClick={() => { window.location.href = '/'; }}
          className="sidebar-item-logout w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group relative"
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Logout</span>}
          {collapsed && <span className="tooltip-base">Logout</span>}
        </button>

        {/* Collapse toggle */}
        <button
          suppressHydrationWarning
          onClick={() => setCollapsed(!collapsed)}
          className="sidebar-item-collapse w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg transition-all duration-150 mt-1"
        >
          {collapsed ? <ChevronRight size={16} /> : (
            <>
              <ChevronLeft size={16} />
              <span className="text-xs font-medium">Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

function SidebarItem({
  item,
  activePath,
  collapsed,
  isNavigating,
  onNavigate,
}: {
  item: NavItem;
  activePath: string;
  collapsed: boolean;
  isNavigating: boolean;
  onNavigate: (href: string) => void;
}) {
  const isActive = activePath === item.href;
  const Icon = item.icon;

  return (
    <li>
      <Link
        href={item.href}
        prefetch={true}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(item.href);
        }}
        className={`sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group relative ${
          isActive ? 'sidebar-item-active' : 'sidebar-item-inactive'
        } ${isNavigating ? 'opacity-80' : ''}`}
      >
        {isActive && (
          <span
            className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
            style={{ background: 'var(--primary)' }}
          />
        )}
        {isNavigating ? (
          <Loader2 size={18} className="shrink-0 animate-spin" style={{ color: 'var(--primary)' }} />
        ) : (
          <Icon size={18} className="shrink-0" />
        )}
        {!collapsed && (
          <span className="text-sm flex-1 truncate">{item.label}</span>
        )}
        {!collapsed && item.badge && item.badge > 0 && !isNavigating && (
          <span
            className="text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center"
            style={{ background: 'var(--accent)', color: 'var(--accent-foreground)', fontSize: '10px' }}
          >
            {item.badge}
          </span>
        )}
        {collapsed && <span className="tooltip-base">{item.label}</span>}
      </Link>
    </li>
  );
}