'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LayoutDashboard, 
  BookOpen, 
  Trophy, 
  BarChart3, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Flame, 
  GraduationCap
} from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useQuizStore } from '@/store/quizStore';

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const loading = useUserStore((state) => state.loading);
  const initialized = useUserStore((state) => state.initialized);
  const fetchUser = useUserStore((state) => state.fetchUser);
  const signOut = useUserStore((state) => state.signOut);
  const isQuizActive = useQuizStore((state) => state.isQuizActive);
  
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Initialize Theme once on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('neet_theme') as 'light' | 'dark';
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    setTheme(initialTheme);
    if (initialTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Hydrate initial user session once on application startup
  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Redirect unauthenticated users away from protected routes
  useEffect(() => {
    if (initialized && !loading && !user && pathname !== '/auth') {
      router.push('/auth');
    }
  }, [initialized, loading, user, pathname, router]);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('neet_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/auth');
  };

  if ((!initialized || (!user && !loading)) && pathname !== '/auth') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground">
        <GraduationCap className="w-12 h-12 text-primary animate-pulse mb-4" />
        <p className="text-sm font-medium tracking-wide animate-pulse">Loading NEET Portal...</p>
      </div>
    );
  }

  // Define navigation links
  const navLinks = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Chapter Tests', href: '/chapters', icon: BookOpen },
    { name: 'NEET Mock Test', href: '/mock', icon: Trophy },
    { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    { name: 'Profile', href: '/auth', icon: User },
  ];

  // If a quiz is active, render a complete distraction-free viewport (no sidebar, no headers, pure test)
  if (isQuizActive) {
    return (
      <div className="min-h-screen bg-background text-foreground selection:bg-blue-500/20">
        <main className="w-full min-h-screen">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* 1. Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-card border-r border-card-border h-screen sticky top-0">
        {/* Logo */}
        <div className="p-6 flex items-center gap-3 border-b border-card-border">
          <GraduationCap className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-lg font-bold tracking-tight text-primary leading-tight">NEET Prep</h1>
            <p className="text-xs text-muted font-medium">Aspirant Workspace</p>
          </div>
        </div>

        {/* User Streak Summary */}
        {user && (
          <div className="mx-4 my-4 p-3 bg-background border border-card-border rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
              <div>
                <p className="text-xs font-semibold text-muted">Daily Streak</p>
                <p className="text-sm font-bold">{user.streak} Days</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                Target {user.target_year}
              </span>
            </div>
          </div>
        )}

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-primary/10 text-primary shadow-sm font-semibold' 
                    : 'text-muted hover:bg-card-border/50 hover:text-foreground'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Footer controls */}
        <div className="p-4 border-t border-card-border space-y-2">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-between w-full px-3 py-2 text-sm text-muted rounded-lg hover:bg-card-border/50 hover:text-foreground"
          >
            <div className="flex items-center gap-3">
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            </div>
            <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${theme === 'dark' ? 'bg-primary' : 'bg-gray-300'}`}>
              <div className={`w-3 h-3 rounded-full bg-white transition-transform ${theme === 'dark' ? 'translate-x-4' : ''}`} />
            </div>
          </button>

          {/* Logout */}
          {user && (
            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-500 rounded-lg hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </aside>

      {/* 2. Mobile Nav & Sidebar */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between p-4 bg-card border-b border-card-border sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-primary" />
            <span className="font-bold tracking-tight">NEET Prep</span>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-1 text-sm font-semibold">
                <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
                <span>{user.streak}d</span>
              </div>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg border border-card-border hover:bg-card-border/50"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Menu Drawer Overlay */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-30 bg-black/40 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
            <div 
              className="absolute top-16 right-0 w-64 bg-card border-l border-card-border h-[calc(100vh-4rem)] p-4 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <nav className="flex-1 space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        isActive 
                          ? 'bg-primary/10 text-primary font-semibold' 
                          : 'text-muted hover:bg-card-border/50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {link.name}
                    </Link>
                  );
                })}
              </nav>

              <div className="pt-4 border-t border-card-border space-y-2">
                <button
                  onClick={() => {
                    toggleTheme();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-between w-full px-3 py-2 text-sm text-muted rounded-lg hover:bg-card-border/50"
                >
                  <div className="flex items-center gap-3">
                    {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                    <span>Theme</span>
                  </div>
                  <span className="text-xs font-semibold uppercase">{theme}</span>
                </button>

                {user && (
                  <button
                    onClick={() => {
                      handleSignOut();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-3 w-full px-3 py-2 text-sm text-red-500 rounded-lg hover:bg-red-500/10"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Log Out</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
