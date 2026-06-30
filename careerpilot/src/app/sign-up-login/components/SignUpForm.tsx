'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, User, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import toast from 'react-hot-toast';

interface SignUpFormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  if (!password) return { score: 0, label: '', color: 'var(--muted)' };
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { score: 1, label: 'Weak', color: 'var(--negative)' };
  if (score <= 2) return { score: 2, label: 'Fair', color: 'var(--warning)' };
  if (score <= 3) return { score: 3, label: 'Good', color: '#34d399' };
  return { score: 4, label: 'Strong', color: 'var(--positive)' };
}

interface SignUpFormProps {
  onSwitchToLogin: () => void;
}

export default function SignUpForm({ onSwitchToLogin }: SignUpFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    setError,
  } = useForm<SignUpFormData>();

  const passwordValue = watch('password', '');
  const strength = getPasswordStrength(passwordValue);

  const onSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    try {
      await signUp(data.email, data.password, { fullName: data.fullName });
      setSuccess(true);
      toast.success('Account created! Welcome to CareerPilot.');
      setTimeout(() => router.push('/dashboard'), 1000);
    } catch (err: any) {
      setError('root', { message: err?.message || 'Sign up failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-8 space-y-4 fade-in">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{ background: 'var(--positive-bg)', border: '1px solid rgba(110, 231, 183, 0.3)' }}
        >
          <CheckCircle2 size={32} style={{ color: 'var(--positive)' }} />
        </div>
        <div>
          <h3 className="text-lg font-bold mb-2">Account created!</h3>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            Welcome to CareerPilot. Your AI career journey starts now.
          </p>
        </div>
        <button onClick={onSwitchToLogin} className="btn-primary w-full mt-4">
          Sign In to Your Account
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 fade-in">
      <div>
        <h2 className="text-xl font-bold mb-1">Create your account</h2>
        <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
          Start your AI-powered career journey — free forever
        </p>
      </div>

      {errors.root && (
        <div
          className="flex items-start gap-2 px-4 py-3 rounded-lg text-sm"
          style={{ background: 'var(--negative-bg)', color: 'var(--negative)', border: '1px solid rgba(248,113,113,0.2)' }}
        >
          {errors.root.message}
        </div>
      )}

      {/* Full Name */}
      <div>
        <label className="block text-sm font-medium mb-1.5">Full name</label>
        <div className="relative">
          <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            {...register('fullName', {
              required: 'Full name is required',
              minLength: { value: 2, message: 'Name must be at least 2 characters' },
            })}
            type="text"
            placeholder="Arjun Kumar"
            className={`input-base pl-9 ${errors.fullName ? 'input-error' : ''}`}
            autoComplete="name"
          />
        </div>
        {errors.fullName && (
          <p className="text-xs mt-1.5" style={{ color: 'var(--negative)' }}>{errors.fullName.message}</p>
        )}
      </div>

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
          />
        </div>
        {errors.email && (
          <p className="text-xs mt-1.5" style={{ color: 'var(--negative)' }}>{errors.email.message}</p>
        )}
      </div>

      {/* Password */}
      <div>
        <label className="block text-sm font-medium mb-1.5">Password</label>
        <div className="relative">
          <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
            type={showPassword ? 'text' : 'password'}
            placeholder="Create a strong password"
            className={`input-base pl-9 pr-10 ${errors.password ? 'input-error' : ''}`}
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--muted-foreground)' }}
            suppressHydrationWarning
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs mt-1.5" style={{ color: 'var(--negative)' }}>{errors.password.message}</p>
        )}
        {passwordValue && (
          <div className="mt-2 space-y-1">
            <div className="flex gap-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={`strength-bar-${i}`}
                  className="password-strength-bar flex-1"
                  style={{
                    background: i <= strength.score ? strength.color : 'var(--muted)',
                  }}
                />
              ))}
            </div>
            <p className="text-xs font-medium" style={{ color: strength.color }}>
              {strength.label} password
            </p>
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div>
        <label className="block text-sm font-medium mb-1.5">Confirm password</label>
        <div className="relative">
          <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (val) => val === passwordValue || 'Passwords do not match',
            })}
            type={showConfirm ? 'text' : 'password'}
            placeholder="Repeat your password"
            className={`input-base pl-9 pr-10 ${errors.confirmPassword ? 'input-error' : ''}`}
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--muted-foreground)' }}
            suppressHydrationWarning
          >
            {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-xs mt-1.5" style={{ color: 'var(--negative)' }}>{errors.confirmPassword.message}</p>
        )}
      </div>

      {/* Terms */}
      <div>
        <div className="flex items-start gap-2">
          <input
            {...register('acceptTerms', { required: 'You must accept the terms to continue' })}
            type="checkbox"
            id="acceptTerms"
            className="w-4 h-4 mt-0.5 rounded shrink-0"
            style={{ accentColor: 'var(--primary)' }}
          />
          <label htmlFor="acceptTerms" className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            I agree to the{' '}
            <a href="#" className="font-medium" style={{ color: 'var(--primary)' }}>Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="font-medium" style={{ color: 'var(--primary)' }}>Privacy Policy</a>
          </label>
        </div>
        {errors.acceptTerms && (
          <p className="text-xs mt-1.5" style={{ color: 'var(--negative)' }}>{errors.acceptTerms.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="btn-primary w-full"
        style={{ height: '42px' }}
      >
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Creating account...
          </>
        ) : (
          'Create Free Account'
        )}
      </button>

      <p className="text-sm text-center" style={{ color: 'var(--muted-foreground)' }}>
        Already have an account?{' '}
        <button type="button" onClick={onSwitchToLogin} className="font-semibold" style={{ color: 'var(--primary)' }}>
          Sign in
        </button>
      </p>
    </form>
  );
}