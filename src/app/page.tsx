'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/store/userStore';
import { db, Attempt, Chapter, UserProfile } from '@/lib/db';
import { 
  Flame, 
  Target, 
  CheckCircle, 
  BookOpen, 
  Activity, 
  ChevronRight, 
  Sparkles, 
  Play, 
  Award,
  BookMarked
} from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const { user } = useUserStore();
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!user) return;

    const loadDashboardData = async () => {
      try {
        const [attemptsData, chaptersData] = await Promise.all([
          db.getAttempts(user.id),
          db.getChapters()
        ]);
        setAttempts(attemptsData);
        setChapters(chaptersData);
      } catch (e) {
        console.error('Failed to load dashboard data:', e);
      } finally {
        setLoadingStats(false);
      }
    };

    loadDashboardData();
  }, [user]);

  if (!user) return null;

  // 1. Calculate Stats
  const totalSolved = attempts.reduce((sum, a) => sum + a.correct + a.wrong + a.skipped, 0);
  const totalCorrect = attempts.reduce((sum, a) => sum + a.correct, 0);
  const totalWrong = attempts.reduce((sum, a) => sum + a.wrong, 0);
  const totalAnswered = totalCorrect + totalWrong;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  // Unique chapters completed (e.g. attempted with score >= 50%)
  const completedChapterIds = new Set(
    attempts.filter(a => a.score >= 50).map(a => a.chapter_id)
  );
  const chaptersCompletedCount = completedChapterIds.size;

  // 2. Calculate Subject-Wise Progress
  // Physics (subject 1), Chemistry (subject 2), Biology (subject 3)
  const physicsChapters = chapters.filter(c => c.subject_id === 1);
  const chemistryChapters = chapters.filter(c => c.subject_id === 2);
  const biologyChapters = chapters.filter(c => c.subject_id === 3);

  const attemptedPhysics = new Set(attempts.filter(a => chapters.find(c => c.id === a.chapter_id)?.subject_id === 1).map(a => a.chapter_id)).size;
  const attemptedChemistry = new Set(attempts.filter(a => chapters.find(c => c.id === a.chapter_id)?.subject_id === 2).map(a => a.chapter_id)).size;
  const attemptedBiology = new Set(attempts.filter(a => chapters.find(c => c.id === a.chapter_id)?.subject_id === 3).map(a => a.chapter_id)).size;

  const phyPercent = physicsChapters.length > 0 ? Math.round((attemptedPhysics / physicsChapters.length) * 100) : 0;
  const chePercent = chemistryChapters.length > 0 ? Math.round((attemptedChemistry / chemistryChapters.length) * 100) : 0;
  const bioPercent = biologyChapters.length > 0 ? Math.round((attemptedBiology / biologyChapters.length) * 100) : 0;

  // 3. Continue Where Left Off
  const lastAttempt = attempts[0]; // ordered by created_at desc in db
  const continueChapter = lastAttempt 
    ? chapters.find(c => c.id === lastAttempt.chapter_id) 
    : null;

  // 4. Daily Goal Progress (Questions solved today)
  const todayStr = new Date().toISOString().split('T')[0];
  const solvedToday = attempts
    .filter(a => a.created_at.startsWith(todayStr))
    .reduce((sum, a) => sum + a.correct + a.wrong, 0);
  const dailyGoalPercent = Math.min(100, Math.round((solvedToday / user.daily_goal) * 100));

  // 5. Today's Recommended Chapters (unattempted chapters, one from each subject)
  const attemptedIds = new Set(attempts.map(a => a.chapter_id));
  const recPhysics = physicsChapters.find(c => !attemptedIds.has(c.id)) || physicsChapters[0];
  const recChemistry = chemistryChapters.find(c => !attemptedIds.has(c.id)) || chemistryChapters[0];
  const recBiology = biologyChapters.find(c => !attemptedIds.has(c.id)) || biologyChapters[0];
  
  const recommendations = [
    { chapter: recPhysics, subject: 'Physics', color: 'text-blue-500 bg-blue-500/10' },
    { chapter: recChemistry, subject: 'Chemistry', color: 'text-amber-500 bg-amber-500/10' },
    { chapter: recBiology, subject: 'Biology', color: 'text-emerald-500 bg-emerald-500/10' }
  ].filter(r => r.chapter !== undefined);

  // Motivational Medical Quotes
  const quotes = [
    "The chapter you are studying today will save someone's life tomorrow.",
    "Wear the white coat with pride, but earn it with study.",
    "Success in NEET isn't about being smart, it's about being consistent.",
    "Every MCQ you solve brings you one meter closer to your dream medical college."
  ];
  const randomQuote = quotes[user.name.charCodeAt(0) % quotes.length];

  return (
    <div className="space-y-10">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-card border border-card-border p-6 md:p-8 rounded-2xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary font-bold text-sm tracking-wide uppercase">
            <Sparkles className="w-4 h-4" />
            <span>Future Doctor Workspace</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Welcome back, Dr. {user.name}</h1>
          <p className="text-muted text-sm max-w-xl italic">"{randomQuote}"</p>
        </div>
        
        {/* Daily Goal Gauge */}
        <div className="flex items-center gap-4 bg-background border border-card-border p-4 rounded-xl min-w-[200px]">
          <div className="relative w-12 h-12 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="24" cy="24" r="20" fill="transparent" stroke="var(--card-border)" strokeWidth="4" />
              <circle cx="24" cy="24" r="20" fill="transparent" stroke="var(--primary)" strokeWidth="4" 
                strokeDasharray={`${2 * Math.PI * 20}`}
                strokeDashoffset={`${2 * Math.PI * 20 * (1 - dailyGoalPercent / 100)}`}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-[10px] font-bold">{dailyGoalPercent}%</span>
          </div>
          <div>
            <p className="text-xs font-bold text-muted">Daily Goal Progress</p>
            <p className="text-sm font-black">{solvedToday} / {user.daily_goal} MCQs</p>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Streak */}
        <div className="bg-card border border-card-border p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-5 text-orange-500">
            <Flame className="w-24 h-24 fill-current" />
          </div>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
            <span className="text-xs font-bold text-muted">Daily Streak</span>
          </div>
          <p className="text-3xl font-black">{user.streak} Days</p>
          <p className="text-[10px] text-muted font-medium">Keep practicing daily to build habit</p>
        </div>

        {/* Solved Questions */}
        <div className="bg-card border border-card-border p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-5 text-blue-500">
            <Target className="w-24 h-24" />
          </div>
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-500" />
            <span className="text-xs font-bold text-muted">Questions Solved</span>
          </div>
          <p className="text-3xl font-black">{totalSolved}</p>
          <p className="text-[10px] text-muted font-medium">{totalCorrect} Correct | {totalWrong} Wrong</p>
        </div>

        {/* Average Accuracy */}
        <div className="bg-card border border-card-border p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-5 text-emerald-500">
            <Activity className="w-24 h-24" />
          </div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-500" />
            <span className="text-xs font-bold text-muted">Average Accuracy</span>
          </div>
          <p className="text-3xl font-black">{accuracy}%</p>
          <p className="text-[10px] text-muted font-medium">Target &gt; 90% for top rank colleges</p>
        </div>

        {/* Chapters Completed */}
        <div className="bg-card border border-card-border p-5 rounded-2xl space-y-2 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-5 text-purple-500">
            <CheckCircle className="w-24 h-24" />
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-purple-500" />
            <span className="text-xs font-bold text-muted">Syllabus Completed</span>
          </div>
          <p className="text-3xl font-black">{chaptersCompletedCount} / 97</p>
          <p className="text-[10px] text-muted font-medium">{Math.round((chaptersCompletedCount / 97) * 100)}% of NCERT finished</p>
        </div>
      </div>

      {/* Subjects Progress & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Subject-wise Progress bars */}
        <div className="lg:col-span-2 bg-card border border-card-border p-6 rounded-2xl space-y-6">
          <div>
            <h2 className="text-lg font-bold">Subject-Wise Completion</h2>
            <p className="text-xs text-muted">Syllabus coverage across core subjects</p>
          </div>

          <div className="space-y-5">
            {/* Physics */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                  Physics
                </span>
                <span className="text-muted">{attemptedPhysics} / 29 Chapters ({phyPercent}%)</span>
              </div>
              <div className="h-2.5 w-full bg-background border border-card-border rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full transition-all duration-500" style={{ width: `${phyPercent}%` }}></div>
              </div>
            </div>

            {/* Chemistry */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                  Chemistry
                </span>
                <span className="text-muted">{attemptedChemistry} / 30 Chapters ({chePercent}%)</span>
              </div>
              <div className="h-2.5 w-full bg-background border border-card-border rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${chePercent}%` }}></div>
              </div>
            </div>

            {/* Biology */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm font-semibold">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                  Biology
                </span>
                <span className="text-muted">{attemptedBiology} / 38 Chapters ({bioPercent}%)</span>
              </div>
              <div className="h-2.5 w-full bg-background border border-card-border rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${bioPercent}%` }}></div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-card-border flex justify-end">
            <Link href="/chapters" className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline">
              <span>View All Chapters</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Continue & Today's Recommendations */}
        <div className="space-y-6">
          {/* Continue where you left off */}
          {continueChapter ? (
            <div className="bg-card border border-card-border p-6 rounded-2xl space-y-4">
              <div>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full uppercase">Continue learning</span>
                <h3 className="text-base font-bold mt-2 truncate">{continueChapter.name}</h3>
                <p className="text-xs text-muted">{continueChapter.class} | Last score: {lastAttempt.score}%</p>
              </div>
              <Link 
                href={`/chapters?start=${continueChapter.id}`} 
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary text-white text-xs font-bold rounded-xl hover:opacity-95 transition-opacity"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Resume Practice</span>
              </Link>
            </div>
          ) : (
            <div className="bg-card border border-card-border p-6 rounded-2xl text-center space-y-3">
              <div className="inline-flex p-3 bg-primary/10 text-primary rounded-full">
                <BookMarked className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold">Start Your First Test</h3>
                <p className="text-xs text-muted mt-1">Begin testing chapter-wise to see progress and accuracy analytics.</p>
              </div>
              <Link href="/chapters" className="inline-flex items-center justify-center w-full py-2.5 bg-primary text-white text-xs font-bold rounded-xl">
                <span>Select Chapter</span>
              </Link>
            </div>
          )}

          {/* Today's Recommendations */}
          <div className="bg-card border border-card-border p-6 rounded-2xl space-y-4">
            <div>
              <h3 className="text-sm font-bold">Recommended for Today</h3>
              <p className="text-[10px] text-muted">Personalized selection to balance subjects</p>
            </div>

            <div className="space-y-3">
              {recommendations.map((rec) => (
                <div key={rec.chapter.id} className="flex items-center justify-between p-2.5 bg-background border border-card-border rounded-xl">
                  <div className="min-w-0 flex-1 pr-2">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${rec.color}`}>
                      {rec.subject}
                    </span>
                    <h4 className="text-xs font-bold mt-1.5 truncate">{rec.chapter.name}</h4>
                  </div>
                  <Link 
                    href={`/chapters?start=${rec.chapter.id}`}
                    className="p-1.5 bg-card hover:bg-card-border/50 border border-card-border rounded-lg text-primary"
                  >
                    <Play className="w-3 h-3 fill-current" />
                  </Link>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
