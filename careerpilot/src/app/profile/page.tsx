'use client';
import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/AppLayout';
import { User, Mail, Briefcase, MapPin, Globe, Link2, Save, CheckCircle2, Camera, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import Icon from '@/components/ui/AppIcon';


interface ProfileData {
  fullName: string;
  email: string;
  currentRole: string;
  targetRole: string;
  location: string;
  website: string;
  github: string;
  linkedin: string;
  bio: string;
  skills: string;
  yearsExperience: string;
}

const defaultProfile: ProfileData = {
  fullName: '',
  email: '',
  currentRole: '',
  targetRole: '',
  location: '',
  website: '',
  github: '',
  linkedin: '',
  bio: '',
  skills: '',
  yearsExperience: '0',
};

export default function ProfilePage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [profile, setProfile] = useState<ProfileData>(defaultProfile);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        if (error && error.code !== 'PGRST116') {
          console.log('Profile fetch error:', error.message);
        }
        if (data) {
          setProfile({
            fullName: data.full_name || '',
            email: data.email || user.email || '',
            currentRole: data.current_position || '',
            targetRole: data.target_role || '',
            location: data.location || '',
            website: data.website || '',
            github: data.github || '',
            linkedin: data.linkedin || '',
            bio: data.bio || '',
            skills: data.skills || '',
            yearsExperience: data.years_experience || '0',
          });
        } else {
          setProfile(prev => ({ ...prev, email: user.email || '' }));
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleChange = (field: keyof ProfileData, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('user_profiles')
        .upsert({
          id: user.id,
          email: profile.email || user.email || '',
          full_name: profile.fullName,
          current_position: profile.currentRole,
          target_role: profile.targetRole,
          location: profile.location,
          website: profile.website,
          github: profile.github,
          linkedin: profile.linkedin,
          bio: profile.bio,
          skills: profile.skills,
          years_experience: profile.yearsExperience,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });
      if (error) {
        console.error('Profile save error:', error);
        toast.error(error.message);
      } else {
        setSaved(true);
        toast.success('Profile saved successfully!');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const initials = profile.fullName
    ? profile.fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : (user?.email?.[0] || 'U').toUpperCase();

  if (isLoading) {
    return (
      <AppLayout activePath="/profile">
        <div className="flex items-center justify-center h-64">
          <Loader2 size={32} className="animate-spin" style={{ color: 'var(--primary)' }} />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout activePath="/profile">
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Profile</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>Manage your personal information and career preferences</p>
          </div>
          <button onClick={handleSave} disabled={isSaving} className="btn-primary">
            {isSaving ? 'Saving...' : saved ? <><CheckCircle2 size={14} />Saved</> : <><Save size={14} />Save Changes</>}
          </button>
        </div>

        {/* Avatar */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-4">
            <div className="relative">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold"
                style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: 'var(--primary-foreground)' }}
              >
                {initials}
              </div>
              <button
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center border-2"
                style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
              >
                <Camera size={12} style={{ color: 'var(--muted-foreground)' }} />
              </button>
            </div>
            <div>
              <p className="font-semibold text-lg">{profile.fullName || 'Your Name'}</p>
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                {profile.currentRole || 'Current Role'} {profile.targetRole ? `-> ${profile.targetRole}` : ''}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>{profile.location}</p>
            </div>
          </div>
        </div>

        {/* Basic Info */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { field: 'fullName' as const, label: 'Full Name', icon: User, type: 'text' },
              { field: 'email' as const, label: 'Email', icon: Mail, type: 'email' },
              { field: 'currentRole' as const, label: 'Current Role', icon: Briefcase, type: 'text' },
              { field: 'targetRole' as const, label: 'Target Role', icon: Briefcase, type: 'text' },
              { field: 'location' as const, label: 'Location', icon: MapPin, type: 'text' },
              { field: 'yearsExperience' as const, label: 'Years of Experience', icon: Briefcase, type: 'number' },
            ].map(({ field, label, icon: Icon, type }) => (
              <div key={field}>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>{label}</label>
                <div className="relative">
                  <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input
                    type={type}
                    value={profile[field]}
                    onChange={e => handleChange(field, e.target.value)}
                    className="input-base pl-9 text-sm"
                    suppressHydrationWarning
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold mb-4">Professional Bio</h3>
          <textarea
            value={profile.bio}
            onChange={e => handleChange('bio', e.target.value)}
            className="input-base resize-none text-sm w-full"
            style={{ minHeight: '100px' }}
            placeholder="Write a brief professional bio..."
            suppressHydrationWarning
          />
        </div>

        {/* Skills */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold mb-2">Skills</h3>
          <p className="text-xs mb-3" style={{ color: 'var(--muted-foreground)' }}>Comma-separated list of your skills</p>
          <input
            value={profile.skills}
            onChange={e => handleChange('skills', e.target.value)}
            className="input-base text-sm w-full"
            placeholder="React, TypeScript, Node.js..."
            suppressHydrationWarning
          />
          <div className="flex flex-wrap gap-2 mt-3">
            {profile.skills.split(',').map(s => s.trim()).filter(Boolean).map(skill => (
              <span key={skill} className="text-xs px-2.5 py-1 rounded-full" style={{ background: 'rgba(110,231,183,0.1)', color: 'var(--primary)', border: '1px solid rgba(110,231,183,0.2)' }}>
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Social Links */}
        <div className="rounded-xl border p-5" style={{ background: 'var(--card)', borderColor: 'var(--border)' }}>
          <h3 className="text-sm font-semibold mb-4">Social & Links</h3>
          <div className="space-y-3">
            {[
              { field: 'website' as const, label: 'Website', icon: Globe, placeholder: 'https://yourwebsite.com' },
              { field: 'github' as const, label: 'GitHub Username', icon: Link2, placeholder: 'yourusername' },
              { field: 'linkedin' as const, label: 'LinkedIn Username', icon: Link2, placeholder: 'your-linkedin' },
            ].map(({ field, label, icon: Icon, placeholder }) => (
              <div key={field}>
                <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--muted-foreground)' }}>{label}</label>
                <div className="relative">
                  <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input
                    value={profile[field]}
                    onChange={e => handleChange(field, e.target.value)}
                    className="input-base pl-9 text-sm"
                    placeholder={placeholder}
                    suppressHydrationWarning
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
