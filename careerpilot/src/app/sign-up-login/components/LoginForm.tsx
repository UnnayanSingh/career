'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff, Mail, Lock, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormProps {
  onSwitchToSignup: () => void;
}

export default function LoginForm({ onSwitchToSignup }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<LoginFormData>({ defaultValues: { rememberMe: false } });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      await signIn(data.email, data.password);
      toast.success('Welcome back!');
      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError('root', {
        message: err?.message || 'Invalid credentials. Please check your email and password.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 fade-in">
      <div>
        <h2 className="text-xl font-bold mb-1">Welcome back</h2>
        <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
          Sign in to your CareerPilot account
        </p>
      </div>

      {/* Root error */}
      {errors.root && (
        <div
          className="flex items-start gap-2 px-4 py-3 rounded-lg text-sm"
          style={{ background: 'var(--negative-bg)', color: 'var(--negative)', border: '1px solid rgba(248,113,113,0.2)' }}
        >
          {errors.root.message}
        </div>
      )}

      {/* Email */}
      <div>
        <label className="block text-sm font-medium mb-1.5">Email address</label>
        <div className="relative">
          <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
            })}
            type="email"
            placeholder="you@company.com"
            className={`input-base pl-9 ${errors.email ? 'input-error' : ''}`}
            autoComplete="email"
            suppressHydrationWarning
          />
        </div>
        {errors.email && (
          <p className="text-xs mt-1.5" style={{ color: 'var(--negative)' }}>{errors.email.message}</p>
        )}
      </div>

      {/* Password */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium">Password</label>
          <Link href="#" className="text-xs font-medium" style={{ color: 'var(--primary)' }}>
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            className={`input-base pl-9 pr-10 ${errors.password ? 'input-error' : ''}`}
            autoComplete="current-password"
            suppressHydrationWarning
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded transition-colors"
            style={{ color: 'var(--muted-foreground)' }}
            suppressHydrationWarning
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs mt-1.5" style={{ color: 'var(--negative)' }}>{errors.password.message}</p>
        )}
      </div>

      {/* Remember me */}
      <div className="flex items-center gap-2">
        <input
          {...register('rememberMe')}
          type="checkbox"
          id="rememberMe"
          className="w-4 h-4 rounded"
          style={{ accentColor: 'var(--primary)' }}
        />
        <label htmlFor="rememberMe" className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
          Remember me for 30 days
        </label>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="btn-primary w-full"
        style={{ height: '42px' }}
        suppressHydrationWarning
      >
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Signing in...
          </>
        ) : (
          'Sign In to CareerPilot'
        )}
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
        <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>or continue with</span>
        <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
      </div>

      {/* Social */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { id: 'social-google', label: 'Google', logo: 'G' },
          { id: 'social-github', label: 'GitHub', logo: '⌥' },
        ].map((s) => (
          <button
            key={s.id}
            type="button"
            className="btn-secondary justify-center"
            style={{ height: '40px' }}
            suppressHydrationWarning
          >
            <span className="font-bold text-sm">{s.logo}</span>
            {s.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-center" style={{ color: 'var(--muted-foreground)' }}>
        Don&apos;t have an account?{' '}
        <button type="button" onClick={onSwitchToSignup} className="font-semibold" style={{ color: 'var(--primary)' }} suppressHydrationWarning>
          Create one free
        </button>
      </p>
    </form>
  );
}