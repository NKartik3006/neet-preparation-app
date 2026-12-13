'use client';

import React, { useEffect, useState } from 'react';
import { db, Attempt, Chapter } from '@/lib/db';
import { useUserStore } from '@/store/userStore';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  Award, 
  Clock, 
  Skull, 
  Flame, 
  HelpCircle,
  AlertCircle
} from 'lucide-react';

export default function Analytics() {
  const { user } = useUserStore();
  
  const [mounted, setMounted] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    if (!user) return;

    const loadAnalyticsData = async () => {
      try {
        const [attemptsData, chaptersData] = await Promise.all([
          db.getAttempts(user.id),
          db.getChapters()
        ]);
        setAttempts(attemptsData);
        setChapters(chaptersData);
      } catch (e) {
        console.error('Failed to load analytics:', e);
      } finally {
        setLoading(false);
      }
    };
    loadAnalyticsData();
  }, [user]);

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-muted space-y-4">
        <HelpCircle className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Compiling learning analytics...</p>
      </div>
    );
  }

  // ==================== STATS PROCESSING ====================

  // 1. Time spent studying (Today / This Week)
  const todayStr = new Date().toISOString().split('T')[0];
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const oneWeekAgoStr = oneWeekAgo.toISOString().split('T')[0];

  const timeTodaySec = attempts
    .filter(a => a.created_at.startsWith(todayStr))
    .reduce((sum, a) => sum + a.time_taken, 0);

  const timeWeekSec = attempts
    .filter(a => a.created_at >= oneWeekAgoStr)
    .reduce((sum, a) => sum + a.time_taken, 0);

  const formatTimeMinutes = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${secs % 60}s`;
  };

  // 2. Accuracy per Subject (Pie/Donut Chart data)
  // Physics (1), Chemistry (2), Biology (3)
  const getSubjectAccuracy = (subjectId: number) => {
    const subjectChapterIds = new Set(chapters.filter(c => c.subject_id === subjectId).map(c => c.id));
    const subAttempts = attempts.filter(a => subjectChapterIds.has(a.chapter_id));
    
    const correct = subAttempts.reduce((sum, a) => sum + a.correct, 0);
    const wrong = subAttempts.reduce((sum, a) => sum + a.wrong, 0);
    const total = correct + wrong;
    
    return total > 0 ? Math.round((correct / total) * 100) : 0;
  };

  const phyAccuracy = getSubjectAccuracy(1);
  const cheAccuracy = getSubjectAccuracy(2);
  const bioAccuracy = getSubjectAccuracy(3);

  const donutData = [
    { name: 'Physics Accuracy', value: phyAccuracy || 0, color: '#38BDF8' },
    { name: 'Chemistry Accuracy', value: cheAccuracy || 0, color: '#F59E0B' },
    { name: 'Biology Accuracy', value: bioAccuracy || 0, color: '#10B981' }
  ].filter(d => d.value > 0); // Hide empty entries for cleaner display

  // If there are no attempts, fill with mock data for aesthetic display
  const finalDonutData = donutData.length > 0 ? donutData : [
    { name: 'Physics (Mock)', value: 65, color: '#38BDF8' },
    { name: 'Chemistry (Mock)', value: 72, color: '#F59E0B' },
    { name: 'Biology (Mock)', value: 80, color: '#10B981' }
  ];

  // 3. Questions solved per day (Bar Chart - Last 7 Days)
  const getSolvedCountForDay = (daysAgo: number) => {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() - daysAgo);
    const dateStr = targetDate.toISOString().split('T')[0];

    const dayAttempts = attempts.filter(a => a.created_at.startsWith(dateStr));
    return dayAttempts.reduce((sum, a) => sum + a.correct + a.wrong, 0);
  };

  const barData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const label = date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });
    return {
      name: label,
      Solved: getSolvedCountForDay(6 - i)
    };
  });

  // 4. Strongest & Weakest Chapters
  // Group attempts by chapter
  const chapterPerformance: Record<number, { chapter: Chapter; correct: number; total: number; accuracy: number }> = {};

  attempts.forEach(attempt => {
    const ch = chapters.find(c => c.id === attempt.chapter_id);
    if (!ch) return;

    if (!chapterPerformance[ch.id]) {
      chapterPerformance[ch.id] = { chapter: ch, correct: 0, total: 0, accuracy: 0 };
    }
    chapterPerformance[ch.id].correct += attempt.correct;
    chapterPerformance[ch.id].total += attempt.correct + attempt.wrong;
  });

  // Calculate accuracies
  const perfList = Object.values(chapterPerformance).map(p => {
    return {
      ...p,
      accuracy: p.total > 0 ? Math.round((p.correct / p.total) * 100) : 0
    };
  });

  // Sort Weakest (lowest accuracy first)
  const weakestChapters = [...perfList]
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 5);

  // Sort Strongest (highest accuracy first)
  const strongestChapters = [...perfList]
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, 5);

  const getSubjectColorClass = (sId: number) => {
    if (sId === 1) return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
    if (sId === 2) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
  };

  const getSubjectName = (sId: number) => {
    if (sId === 1) return 'Physics';
    if (sId === 2) return 'Chemistry';
    return 'Biology';
  };

  return (
    <div className="space-y-10">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Performance Analytics</h1>
        <p className="text-muted text-sm mt-2">Deep dive into accuracy patterns, syllabus strengths, and weak chapters</p>
      </div>

      {/* Time Tracking Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Time Study Today */}
        <div className="bg-card border border-card-border p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-primary/10 text-primary rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted block uppercase">Study Time Today</span>
            <p className="text-xl font-black">{formatTimeMinutes(timeTodaySec)}</p>
          </div>
        </div>

        {/* Time Study This Week */}
        <div className="bg-card border border-card-border p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-primary/10 text-primary rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted block uppercase">Study Time (Last 7 Days)</span>
            <p className="text-xl font-black">{formatTimeMinutes(timeWeekSec)}</p>
          </div>
        </div>

        {/* Dynamic Streak Display */}
        <div className="bg-card border border-card-border p-5 rounded-2xl flex items-center gap-4">
          <div className="p-3 bg-orange-500/10 text-orange-500 rounded-xl">
            <Flame className="w-6 h-6 fill-orange-500" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-muted block uppercase">Daily Streak Status</span>
            <p className="text-xl font-black">{user.streak} Days Active</p>
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Accuracy pie chart */}
        <div className="bg-card border border-card-border p-6 rounded-2xl space-y-4">
          <div>
            <h2 className="text-base font-bold">Accuracy per Subject</h2>
            <p className="text-xs text-muted">Average correct vs wrong ratio in chapter exams</p>
          </div>
          
          <div className="h-64">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={finalDonutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {finalDonutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-background border border-card-border border-dashed rounded-xl animate-pulse flex items-center justify-center text-xs text-muted font-bold">
                Rendering Chart...
              </div>
            )}
          </div>
        </div>

        {/* Solved Questions last 7 days bar chart */}
        <div className="bg-card border border-card-border p-6 rounded-2xl space-y-4">
          <div>
            <h2 className="text-base font-bold">Daily Solved MCQs</h2>
            <p className="text-xs text-muted">Volume of questions answered over the past week</p>
          </div>
          
          <div className="h-64">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                  <Bar dataKey="Solved" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-background border border-card-border border-dashed rounded-xl animate-pulse flex items-center justify-center text-xs text-muted font-bold">
                Rendering Chart...
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Strongest and Weakest chapters list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Weakest Chapters */}
        <div className="bg-card border border-card-border p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2">
            <Skull className="w-5 h-5 text-red-500" />
            <div>
              <h2 className="text-base font-bold">Weakest Chapters</h2>
              <p className="text-xs text-muted">Chapters sorted by lowest average accuracy</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {weakestChapters.length > 0 ? (
              weakestChapters.map((item) => (
                <div key={item.chapter.id} className="flex items-center justify-between p-3 bg-background border border-card-border rounded-xl">
                  <div className="min-w-0 flex-1 pr-2">
                    <span className={`text-[8px] font-extrabold border px-2 py-0.5 rounded uppercase ${getSubjectColorClass(item.chapter.subject_id)}`}>
                      {getSubjectName(item.chapter.subject_id)}
                    </span>
                    <h3 className="text-xs font-bold truncate mt-2 leading-tight select-text">{item.chapter.name}</h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-red-500 bg-red-500/10 border border-red-500/20 px-2 py-1 rounded-lg">
                      {item.accuracy}% Accuracy
                    </span>
                    <span className="block text-[8px] text-muted font-bold mt-1.5">{item.total} Questions Solved</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 border border-dashed border-card-border rounded-xl text-xs text-muted font-semibold">
                Complete chapter-wise tests to identify weak areas.
              </div>
            )}
          </div>
        </div>

        {/* Strongest Chapters */}
        <div className="bg-card border border-card-border p-6 rounded-2xl space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-500" />
            <div>
              <h2 className="text-base font-bold">Strongest Chapters</h2>
              <p className="text-xs text-muted">Chapters sorted by highest average accuracy</p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {strongestChapters.length > 0 ? (
              strongestChapters.map((item) => (
                <div key={item.chapter.id} className="flex items-center justify-between p-3 bg-background border border-card-border rounded-xl">
                  <div className="min-w-0 flex-1 pr-2">
                    <span className={`text-[8px] font-extrabold border px-2 py-0.5 rounded uppercase ${getSubjectColorClass(item.chapter.subject_id)}`}>
                      {getSubjectName(item.chapter.subject_id)}
                    </span>
                    <h3 className="text-xs font-bold truncate mt-2 leading-tight select-text">{item.chapter.name}</h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg">
                      {item.accuracy}% Accuracy
                    </span>
                    <span className="block text-[8px] text-muted font-bold mt-1.5">{item.total} Questions Solved</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 border border-dashed border-card-border rounded-xl text-xs text-muted font-semibold">
                Complete chapter-wise tests to identify strong areas.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
