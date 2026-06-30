'use client';
import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Settings, Bell, Shield, User, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [notifications, setNotifications] = useState({
    resumeAnalysis: true,
    skillGapAlerts: true,
    roadmapReminders: true,
    interviewReminders: false,
    weeklyReport: true,
    emailDigest: false,
  });

  const [privacy, setPrivacy] = useState({
    shareAnalytics: true,
    publicProfile: false,
    dataRetention: '1year',
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setIsSaving(false);
    toast.success('Settings saved!');
  };

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!checked)}
      suppressHydrationWarning
      className="relative w-10 h-5 rounded-full transition-colors duration-200 shrink-0"
      style={{ background: checked ? 'var(--primary)' : 'var(--muted)' }}
    >
      <span
        className="absolute top-0.5 w-4 h-4 rounded-full transition-transform duration-200"
        style={{
          background: 'white',
          transform: checked ? 'translateX(22px)' : 'translateX(2px)',
        }}
      />
    </button>
  );

  return (
    <AppLayout activePath="/settings">
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>Manage your account preferences</p>
          </div>
          <button onClick={handleSave} disabled={isSaving} className="btn-primary">
            {isSaving ? 'Saving...' : <><Save size={14} />Save Changes</>}
          </button>
        </div>

        {/* Notifications */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 mb-4">
            <Bell size={15} style={{ color: 'var(--accent)' }} />
            <h3 className="text-sm font-semibold">Notifications</h3>
          </div>
          <div className="space-y-4">
            {[
              { key: 'resumeAnalysis' as const, label: 'Resume Analysis Complete', desc: 'Get notified when your resume analysis is ready' },
              { key: 'skillGapAlerts' as const, label: 'Skill Gap Alerts', desc: 'Alerts when new skill gaps are detected for your target role' },
              { key: 'roadmapReminders' as const, label: 'Roadmap Reminders', desc: 'Weekly reminders to complete your learning roadmap steps' },
              { key: 'interviewReminders' as const, label: 'Interview Reminders', desc: 'Reminders for scheduled mock interview sessions' },
              { key: 'weeklyReport' as const, label: 'Weekly Progress Report', desc: 'Summary of your career progress every Monday' },
              { key: 'emailDigest' as const, label: 'Email Digest', desc: 'Daily email with career tips and job market insights' },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{desc}</p>
                </div>
                <Toggle checked={notifications[key]} onChange={v => setNotifications(prev => ({ ...prev, [key]: v }))} />
              </div>
            ))}
          </div>
        </div>

        {/* Privacy */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 mb-4">
            <Shield size={15} style={{ color: 'var(--positive)' }} />
            <h3 className="text-sm font-semibold">Privacy & Data</h3>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Share Analytics</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>Help improve CareerPilot by sharing anonymized usage data</p>
              </div>
              <Toggle checked={privacy.shareAnalytics} onChange={v => setPrivacy(prev => ({ ...prev, shareAnalytics: v }))} />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">Public Profile</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>Allow others to view your career profile</p>
              </div>
              <Toggle checked={privacy.publicProfile} onChange={v => setPrivacy(prev => ({ ...prev, publicProfile: v }))} />
            </div>
            <div>
              <p className="text-sm font-medium mb-1.5">Data Retention</p>
              <select
                value={privacy.dataRetention}
                onChange={e => setPrivacy(prev => ({ ...prev, dataRetention: e.target.value }))}
                className="input-base text-sm"
              >
                <option value="6months">6 months</option>
                <option value="1year">1 year</option>
                <option value="2years">2 years</option>
                <option value="forever">Keep forever</option>
              </select>
            </div>
          </div>
        </div>

        {/* Account */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 mb-4">
            <User size={15} style={{ color: 'var(--warning)' }} />
            <h3 className="text-sm font-semibold">Account</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg" style={{ background: 'var(--muted)' }}>
              <div>
                <p className="text-sm font-medium">Current Plan</p>
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Pro Plan — All features unlocked</p>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ background: 'rgba(110,231,183,0.1)', color: 'var(--positive)' }}>
                Active
              </span>
            </div>
            <button
              className="w-full text-sm py-2.5 px-4 rounded-lg border text-left transition-colors"
              style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
            >
              Change Password
            </button>
            <button
              className="w-full text-sm py-2.5 px-4 rounded-lg border text-left transition-colors"
              style={{ borderColor: 'rgba(248,113,113,0.3)', color: 'var(--negative)' }}
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
