'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db, MockTestResult, Chapter, Question } from '@/lib/db';
import { useUserStore } from '@/store/userStore';
import { useQuizStore } from '@/store/quizStore';
import { 
  Trophy, 
  Play, 
  Clock, 
  HelpCircle, 
  ShieldAlert, 
  CheckCircle,
  TrendingUp,
  Award,
  BookOpen
} from 'lucide-react';

export default function MockTestLanding() {
  const router = useRouter();
  const { user } = useUserStore();
  const { startMockQuiz } = useQuizStore();

  const [mockAttempts, setMockAttempts] = useState<MockTestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [preparingTest, setPreparingTest] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const loadMockAttempts = async () => {
      try {
        const data = await db.getMockTests(user.id);
        setMockAttempts(data);
      } catch (e) {
        console.error('Failed to load mock tests:', e);
      } finally {
        setLoading(false);
      }
    };
    loadMockAttempts();
  }, [user]);

  const handleStartMockTest = async () => {
    if (!user) {
      router.push('/auth');
      return;
    }
    setPreparingTest(true);
    setErrorMsg(null);
    try {
      const [chapters, allQuestions] = await Promise.all([
        db.getChapters(),
        db.getAllQuestions()
      ]);

      if (!allQuestions || allQuestions.length === 0) {
        throw new Error('No questions found in the database. Please verify that your seed data is populated.');
      }
      
      // Filter questions locally by subject
      const phyQs: Question[] = [];
      const cheQs: Question[] = [];
      const bioQs: Question[] = [];

      const chaptersMap = new Map(chapters.map(c => [c.id, c]));

      for (const q of allQuestions) {
        const ch = chaptersMap.get(q.chapter_id);
        if (ch) {
          if (ch.subject_id === 1) phyQs.push(q);
          else if (ch.subject_id === 2) cheQs.push(q);
          else if (ch.subject_id === 3) bioQs.push(q);
        }
      }

      // Fisher-Yates Shuffle
      const shuffle = <T,>(array: T[]): T[] => {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
      };

      const selectMockQuestions = (pool: Question[], easyCount: number, mediumCount: number, hardCount: number): Question[] => {
        const easy = shuffle(pool.filter(q => q.difficulty === 'Easy'));
        const medium = shuffle(pool.filter(q => q.difficulty === 'Medium'));
        const hard = shuffle(pool.filter(q => q.difficulty === 'Hard'));

        const selected: Question[] = [];
        const totalNeeded = easyCount + mediumCount + hardCount;

        const selectedEasy = easy.slice(0, easyCount);
        const selectedMedium = medium.slice(0, mediumCount);
        const selectedHard = hard.slice(0, hardCount);

        selected.push(...selectedEasy, ...selectedMedium, ...selectedHard);

        // Fallback: If we don't have enough from specific difficulties, fill from the rest of the pool
        if (selected.length < totalNeeded) {
          const selectedIds = new Set(selected.map(q => q.id));
          const remaining = shuffle(pool.filter(q => !selectedIds.has(q.id)));
          const extraNeeded = totalNeeded - selected.length;
          selected.push(...remaining.slice(0, extraNeeded));
        }

        return shuffle(selected);
      };

      // Collect NEET layout questions: 45 Physics, 45 Chemistry, 90 Biology
      // Distribution per subject: 30% Easy, 50% Medium, 20% Hard
      // Physics (45 Qs): 14 Easy, 22 Medium, 9 Hard
      // Chemistry (45 Qs): 14 Easy, 22 Medium, 9 Hard
      // Biology (90 Qs): 27 Easy, 45 Medium, 18 Hard
      const selectedPhysics = selectMockQuestions(phyQs, 14, 22, 9);
      const selectedChemistry = selectMockQuestions(cheQs, 14, 22, 9);
      const selectedBiology = selectMockQuestions(bioQs, 27, 45, 18);

      const mockQuestions = [
        ...selectedPhysics,
        ...selectedChemistry,
        ...selectedBiology
      ];

      // Start quiz
      startMockQuiz(mockQuestions);
      router.push('/quiz');
    } catch (e: any) {
      console.error('Failed to start mock test:', e);
      setErrorMsg(e.message || 'Failed to compile mock test questions.');
      setPreparingTest(false);
    }
  };

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-muted space-y-4">
        <HelpCircle className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Loading mock test portal...</p>
      </div>
    );
  }

  // Calculate highest score
  const highestScore = mockAttempts.length > 0 
    ? Math.max(...mockAttempts.map(m => m.total_score)) 
    : 0;

  const averageScore = mockAttempts.length > 0
    ? Math.round(mockAttempts.reduce((sum, m) => sum + m.total_score, 0) / mockAttempts.length)
    : 0;

  return (
    <div className="space-y-10">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">NEET Mock Tests</h1>
        <p className="text-muted text-sm mt-2">Take full-length simulated exams under real NEET test conditions</p>
      </div>

      {/* Simulator Hero & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Exam Launch Card (Col 1-2) */}
        <div className="lg:col-span-2 bg-card border border-card-border p-6 md:p-8 rounded-2xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-bold text-sm tracking-wide uppercase">
              <Award className="w-5 h-5" />
              <span>National NEET Test Simulator</span>
            </div>
            
            <h2 className="text-xl font-bold">NEET Full Syllabus Mock Test (AIR Series)</h2>
            <p className="text-sm text-muted leading-relaxed">
              This mock test mimics the actual NEET examination layout. It will cover 180 questions selected proportionately from all NCERT chapters in Physics, Chemistry, and Biology.
            </p>

            {/* Test Rules grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <div className="bg-background border border-card-border p-3 rounded-xl">
                <span className="text-[10px] font-bold text-muted block uppercase">Questions</span>
                <span className="text-sm font-black">180 MCQs</span>
              </div>
              <div className="bg-background border border-card-border p-3 rounded-xl">
                <span className="text-[10px] font-bold text-muted block uppercase">Marks</span>
                <span className="text-sm font-black">720 Max</span>
              </div>
              <div className="bg-background border border-card-border p-3 rounded-xl">
                <span className="text-[10px] font-bold text-muted block uppercase">Time Limit</span>
                <span className="text-sm font-black text-primary">3h 20m</span>
              </div>
              <div className="bg-background border border-card-border p-3 rounded-xl">
                <span className="text-[10px] font-bold text-muted block uppercase">Marking Scheme</span>
                <span className="text-sm font-black text-red-500">+4 / -1</span>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-500/10 border border-red-500/25 text-red-500 text-xs rounded-xl flex items-start gap-2.5 font-bold">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-normal">{errorMsg}</p>
              </div>
            )}

            {/* Warning banner */}
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-normal">
                <strong>Attention:</strong> Hitting "Start Test" initiates a locked, timed session. You cannot pause the timer. Closing or refreshing the page will auto-submit the exam. Ensure you have 3 hours of uninterrupted study time.
              </p>
            </div>
          </div>

          <button
            onClick={handleStartMockTest}
            disabled={preparingTest}
            className="w-full sm:w-auto self-start px-8 py-3.5 bg-primary hover:opacity-95 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <span>{preparingTest ? 'Compiling 180 Questions...' : 'Start Full Mock Test Now'}</span>
            <Play className="w-4 h-4 fill-white" />
          </button>
        </div>

        {/* Quick statistics dashboard (Col 3) */}
        <div className="bg-card border border-card-border p-6 rounded-2xl flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-sm font-bold text-muted uppercase tracking-wider mb-4">Mock Test Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-card-border">
                <span className="text-xs text-muted font-semibold">Total Mock Tests Taken</span>
                <span className="text-sm font-bold">{mockAttempts.length}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-card-border">
                <span className="text-xs text-muted font-semibold">Highest Score Achieved</span>
                <span className="text-sm font-bold text-primary">{highestScore} / 720</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-card-border">
                <span className="text-xs text-muted font-semibold">Average Mock Score</span>
                <span className="text-sm font-bold">{averageScore} / 720</span>
              </div>
            </div>
          </div>

          {mockAttempts.length > 0 && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-black text-emerald-600 dark:text-emerald-400">Score Trend</p>
                <p className="text-[10px] text-muted font-medium mt-0.5">Your scores are showing progress towards AIIMS cutoffs.</p>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* 4. Mock History Table */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold">Past Mock Test Results</h2>
          <p className="text-xs text-muted">Review details and subject analysis of your simulated attempts</p>
        </div>

        {mockAttempts.length > 0 ? (
          <div className="bg-card border border-card-border rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-semibold">
                <thead className="bg-background border-b border-card-border text-muted uppercase text-[9px] font-black">
                  <tr>
                    <th className="p-4">Date Attempted</th>
                    <th className="p-4">Total Score</th>
                    <th className="p-4">Physics</th>
                    <th className="p-4">Chemistry</th>
                    <th className="p-4">Biology</th>
                    <th className="p-4">Time Taken</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border/60">
                  {mockAttempts.map((mock) => (
                    <tr key={mock.id} className="hover:bg-background/40">
                      <td className="p-4 font-bold text-foreground">
                        {new Date(mock.created_at).toLocaleDateString(undefined, { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </td>
                      <td className="p-4 text-sm font-black text-primary">
                        {mock.total_score} <span className="text-[10px] text-muted font-bold">/ 720</span>
                      </td>
                      <td className="p-4 text-muted">{mock.phy_score} / 180</td>
                      <td className="p-4 text-muted">{mock.che_score} / 180</td>
                      <td className="p-4 text-muted">{mock.bio_score} / 360</td>
                      <td className="p-4 text-muted">{formatTime(mock.time_taken)}</td>
                      <td className="p-4 text-right">
                        <Link
                          href={`/results?id=${mock.id}&type=mock`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary/10 hover:bg-primary hover:text-white text-primary text-[10px] font-bold rounded-lg transition-all"
                        >
                          Review Answers
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="text-center py-12 bg-card border border-card-border rounded-xl space-y-2">
            <Trophy className="w-10 h-10 text-muted mx-auto" />
            <p className="font-bold text-sm">No Mock Tests Attempted Yet</p>
            <p className="text-xs text-muted">Complete your first 3-hour grand simulator test to log results here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
