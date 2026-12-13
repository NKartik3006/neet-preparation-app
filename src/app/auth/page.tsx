'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/userStore';
import { 
  User, 
  Mail, 
  Target, 
  Flame, 
  Check, 
  Settings, 
  ArrowRight,
  LogOut,
  Sparkles,
  Calendar,
  Goal
} from 'lucide-react';

export default function AuthPage() {
  const router = useRouter();
  const { user, loading, signUp, signIn, updateProfile, signOut } = useUserStore();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [targetYear, setTargetYear] = useState(2026);
  const [dailyGoal, setDailyGoal] = useState(50);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Load user data if logged in
  useEffect(() => {
    if (user) {
      setName(user.name);
      setTargetYear(user.target_year);
      setDailyGoal(user.daily_goal);
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);

    try {
      if (isLogin) {
        if (!email.trim()) throw new Error('Email is required');
        const res = await signIn(email.trim());
        if (res) {
          setSuccessMsg('Logged in successfully!');
          setTimeout(() => router.push('/'), 1000);
        } else {
          throw new Error('Sign in failed');
        }
      } else {
        if (!email.trim() || !name.trim()) throw new Error('All fields are required');
        const res = await signUp(email.trim(), name.trim(), targetYear, dailyGoal);
        if (res) {
          setSuccessMsg('Account registered successfully!');
          setTimeout(() => router.push('/'), 1000);
        } else {
          throw new Error('Sign up failed');
        }
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during authentication');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);

    try {
      await updateProfile({ name, target_year: targetYear, daily_goal: dailyGoal });
      setSuccessMsg('Profile updated successfully!');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setAuthError(err.message || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleOAuth = async () => {
    setAuthError(null);
    setIsSubmitting(true);
    try {
      // Direct mock Google Login using email
      const mockEmail = 'neet.aspirant@gmail.com';
      const res = await signIn(mockEmail);
      if (res) {
        setSuccessMsg('OAuth authentication successful!');
        setTimeout(() => router.push('/'), 1000);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Google login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.refresh();
  };

  // Profile Dashboard (If already logged in)
  if (user) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Student Profile</h1>
          <p className="text-muted text-sm mt-2">Manage your target goals and platform settings</p>
        </div>

        {/* Profile Card */}
        <div className="bg-card border border-card-border rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-card-border pb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold">{user.name}</h2>
                <p className="text-sm text-muted">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-xl font-bold">
              <Flame className="w-5 h-5 fill-orange-500 text-orange-500" />
              <span>{user.streak} Day Streak</span>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            {authError && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-xl">
                {authError}
              </div>
            )}
            {successMsg && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Full Name */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-muted block">Student Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-muted" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-background border border-card-border rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              {/* Target Year */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-muted block">NEET Target Year</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-muted" />
                  <select
                    value={targetYear}
                    onChange={(e) => setTargetYear(Number(e.target.value))}
                    className="w-full bg-background border border-card-border rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary appearance-none"
                  >
                    <option value={2025}>NEET 2025</option>
                    <option value={2026}>NEET 2026</option>
                    <option value={2027}>NEET 2027</option>
                  </select>
                </div>
              </div>

              {/* Daily Target MCQ Goal */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-muted block">Daily Goal (MCQs/Day)</label>
                <div className="relative">
                  <Goal className="absolute left-3 top-3 w-5 h-5 text-muted" />
                  <input
                    type="number"
                    min={10}
                    max={200}
                    value={dailyGoal}
                    onChange={(e) => setDailyGoal(Number(e.target.value))}
                    required
                    className="w-full bg-background border border-card-border rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-primary text-white text-sm font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isSubmitting ? 'Updating...' : 'Save Settings'}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center gap-2 px-6 py-3 bg-red-500/10 text-red-500 text-sm font-bold rounded-xl hover:bg-red-500/20 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Auth Form
  return (
    <div className="max-w-md mx-auto py-12 space-y-8">
      {/* Brand Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex p-3 bg-primary/10 rounded-2xl text-primary mb-2">
          <Settings className="w-8 h-8 animate-spin" style={{ animationDuration: '6s' }} />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">NEET Prep Workspace</h1>
        <p className="text-muted text-sm">Join the distraction-free exam portal for medical aspirants</p>
      </div>

      {/* Auth Card */}
      <div className="bg-card border border-card-border rounded-2xl p-6 md:p-8 shadow-sm">
        {/* Toggle tabs */}
        <div className="flex border-b border-card-border mb-6">
          <button
            onClick={() => {
              setIsLogin(true);
              setAuthError(null);
            }}
            className={`flex-1 pb-3 text-sm font-bold border-b-2 text-center transition-all ${
              isLogin 
                ? 'border-primary text-foreground' 
                : 'border-transparent text-muted hover:text-foreground'
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => {
              setIsLogin(false);
              setAuthError(null);
            }}
            className={`flex-1 pb-3 text-sm font-bold border-b-2 text-center transition-all ${
              !isLogin 
                ? 'border-primary text-foreground' 
                : 'border-transparent text-muted hover:text-foreground'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {authError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-xl">
              {authError}
            </div>
          )}
          {successMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-sm rounded-xl flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Full Name (Sign Up only) */}
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted block">Student Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-muted" />
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLogin}
                  className="w-full bg-background border border-card-border rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
          )}

          {/* Email Address */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-muted block">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-muted" />
              <input
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-background border border-card-border rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          {/* Target & Daily Goal (Sign Up only) */}
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted block">Target Year</label>
                <select
                  value={targetYear}
                  onChange={(e) => setTargetYear(Number(e.target.value))}
                  className="w-full bg-background border border-card-border rounded-xl py-2.5 px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value={2025}>2025</option>
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted block">Daily Goal (Q)</label>
                <input
                  type="number"
                  min={10}
                  value={dailyGoal}
                  onChange={(e) => setDailyGoal(Number(e.target.value))}
                  required={!isLogin}
                  className="w-full bg-background border border-card-border rounded-xl py-2.5 px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white text-sm font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 mt-6"
          >
            <span>{isSubmitting ? 'Authenticating...' : isLogin ? 'Access Platform' : 'Register & Start'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-card-border"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted font-bold">Or continue with</span>
          </div>
        </div>

        {/* Google Login button */}
        <button
          onClick={handleGoogleOAuth}
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-3 py-2.5 border border-card-border rounded-xl hover:bg-card-border/50 text-sm font-semibold transition-colors disabled:opacity-50"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Sign In with Google</span>
        </button>
      </div>
    </div>
  );
}
