'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { db, Chapter, Attempt } from '@/lib/db';
import { useUserStore } from '@/store/userStore';
import { useQuizStore } from '@/store/quizStore';
import { 
  Search, 
  Filter, 
  BookOpen, 
  HelpCircle, 
  CheckCircle, 
  Timer, 
  AlertCircle,
  Play,
  RotateCcw,
  Sparkles,
  Info,
  X
} from 'lucide-react';

function ChaptersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUserStore();
  const { startChapterQuiz } = useQuizStore();

  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [attempts, setAttempts] = useState<(Attempt & { testNo?: number })[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [activeSubject, setActiveSubject] = useState<number>(1); // 1: Physics, 2: Chemistry, 3: Biology
  const [statusFilter, setStatusFilter] = useState<'All' | 'Completed' | 'In Progress' | 'Not Started'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState<'All' | 'Class 11' | 'Class 12'>('All');

  // Confirmation Modal
  const [selectedChapterForTest, setSelectedChapterForTest] = useState<Chapter | null>(null);
  const [selectedTestNo, setSelectedTestNo] = useState<number>(1);
  const [startingTest, setStartingTest] = useState(false);

  // Load Data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [chaptersData, attemptsData] = await Promise.all([
          db.getChapters(),
          user ? db.getAttempts(user.id) : []
        ]);

        // Enrich attemptsData with local storage neet_quiz_details_<id> testNo:
        const enrichedAttempts = (attemptsData || []).map(attempt => {
          let testNo = 1;
          try {
            const localDetails = localStorage.getItem(`neet_quiz_details_${attempt.id}`);
            if (localDetails) {
              const parsed = JSON.parse(localDetails);
              if (parsed && typeof parsed.testNo === 'number') {
                testNo = parsed.testNo;
              }
            }
          } catch (e) {
            console.error('Error parsing local details for attempt', attempt.id, e);
          }
          return { ...attempt, testNo };
        });

        setChapters(chaptersData);
        setAttempts(enrichedAttempts);

        // Check query params
        const subjectParam = searchParams.get('subject');
        if (subjectParam) {
          const sId = subjectParam.toLowerCase() === 'physics' ? 1 
                    : subjectParam.toLowerCase() === 'chemistry' ? 2 
                    : subjectParam.toLowerCase() === 'biology' ? 3 : 1;
          setActiveSubject(sId);
        }

        const startParam = searchParams.get('start');
        const testNoParam = searchParams.get('testNo');
        if (startParam && chaptersData.length > 0) {
          const startChapter = chaptersData.find(c => c.id === Number(startParam));
          if (startChapter) {
            setSelectedChapterForTest(startChapter);
            setActiveSubject(startChapter.subject_id);
            if (testNoParam) {
              const testVal = Number(testNoParam);
              if (testVal >= 1 && testVal <= 3) {
                setSelectedTestNo(testVal);
              }
            } else {
              // Pre-select first incomplete/unstarted test
              const t1 = enrichedAttempts.filter(a => a.chapter_id === startChapter.id && a.testNo === 1);
              const t2 = enrichedAttempts.filter(a => a.chapter_id === startChapter.id && a.testNo === 2);
              if (t1.length === 0) setSelectedTestNo(1);
              else if (t2.length === 0) setSelectedTestNo(2);
              else setSelectedTestNo(3);
            }
          }
        }
      } catch (e) {
        console.error('Error loading chapters data:', e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user, searchParams]);

  // Determine individual test stats
  const getTestStats = (chapterId: number, testNo: number) => {
    const testAttempts = attempts.filter(a => a.chapter_id === chapterId && a.testNo === testNo);
    if (testAttempts.length === 0) {
      return { status: 'Not Started', lastScore: null };
    }
    const sorted = [...testAttempts].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const latestAttempt = sorted[0];
    const isCompleted = testAttempts.some(a => a.score >= 50);
    return {
      status: isCompleted ? 'Completed' : 'In Progress',
      lastScore: latestAttempt.score
    };
  };

  // Determine chapter status & score
  const getChapterStats = (chapterId: number) => {
    const test1 = getTestStats(chapterId, 1);
    const test2 = getTestStats(chapterId, 2);
    const test3 = getTestStats(chapterId, 3);
    
    const completedCount = 
      (test1.status === 'Completed' ? 1 : 0) + 
      (test2.status === 'Completed' ? 1 : 0) + 
      (test3.status === 'Completed' ? 1 : 0);
      
    const inProgressCount = 
      (test1.status === 'In Progress' ? 1 : 0) + 
      (test2.status === 'In Progress' ? 1 : 0) + 
      (test3.status === 'In Progress' ? 1 : 0);
    
    const startedCount = 
      (test1.status !== 'Not Started' ? 1 : 0) + 
      (test2.status !== 'Not Started' ? 1 : 0) + 
      (test3.status !== 'Not Started' ? 1 : 0);

    if (completedCount === 3) {
      return { status: 'Completed', text: 'Completed (3/3 Tests)', completedCount };
    } else if (startedCount > 0) {
      return { status: 'In Progress', text: `In Progress (${completedCount}/3 Completed)`, completedCount };
    } else {
      return { status: 'Not Started', text: 'Not Started', completedCount: 0 };
    }
  };

  // Filter logic
  const filteredChapters = chapters.filter(c => {
    // Subject filter
    if (c.subject_id !== activeSubject) return false;

    // Class filter
    if (classFilter !== 'All' && c.class !== classFilter) return false;

    // Search filter
    if (searchQuery.trim() !== '') {
      if (!c.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    }

    // Status filter
    const stats = getChapterStats(c.id);
    if (statusFilter === 'Completed' && stats.status !== 'Completed') return false;
    if (statusFilter === 'In Progress' && stats.status !== 'In Progress') return false;
    if (statusFilter === 'Not Started' && stats.status !== 'Not Started') return false;

    return true;
  });

  const handleStartTest = async (chapter: Chapter, testNo: number) => {
    if (!user) {
      router.push('/auth');
      return;
    }
    setStartingTest(true);
    try {
      const questions = await db.getQuestions(chapter.id);
      
      // Slice questions based on selected testNo:
      // Test 1: 0 to 44
      // Test 2: 45 to 89
      // Test 3: 90 to 134
      let testQuestions = [];
      if (testNo === 1) {
        testQuestions = questions.slice(0, 45);
      } else if (testNo === 2) {
        testQuestions = questions.slice(45, 90);
      } else if (testNo === 3) {
        testQuestions = questions.slice(90, 135);
      } else {
        testQuestions = questions.slice(0, 45);
      }

      startChapterQuiz(chapter, testQuestions, testNo);
      router.push('/quiz');
    } catch (e) {
      console.error('Failed to start quiz:', e);
      setStartingTest(false);
    }
  };

  const handleOpenLaunchModal = (chapter: Chapter) => {
    setSelectedChapterForTest(chapter);
    
    // Auto-select the first incomplete or unstarted test
    const test1 = getTestStats(chapter.id, 1);
    const test2 = getTestStats(chapter.id, 2);
    const test3 = getTestStats(chapter.id, 3);
    
    if (test1.status === 'Not Started' || test1.status === 'In Progress') {
      setSelectedTestNo(1);
    } else if (test2.status === 'Not Started' || test2.status === 'In Progress') {
      setSelectedTestNo(2);
    } else if (test3.status === 'Not Started' || test3.status === 'In Progress') {
      setSelectedTestNo(3);
    } else {
      setSelectedTestNo(1);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-muted space-y-4">
        <HelpCircle className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Loading chapter catalog...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Chapter-Wise Practice</h1>
        <p className="text-muted text-sm mt-2">Solve timed NEET-style MCQs to test concepts and track syllabus coverage</p>
      </div>

      {/* Subject Tabs */}
      <div className="flex border-b border-card-border">
        {[
          { id: 1, name: 'Physics (29)', count: 29 },
          { id: 2, name: 'Chemistry (30)', count: 30 },
          { id: 3, name: 'Biology (38)', count: 38 }
        ].map(subj => (
          <button
            key={subj.id}
            onClick={() => setActiveSubject(subj.id)}
            className={`pb-3 px-6 text-sm font-bold border-b-2 text-center transition-all ${
              activeSubject === subj.id 
                ? 'border-primary text-foreground' 
                : 'border-transparent text-muted hover:text-foreground'
            }`}
          >
            {subj.name}
          </button>
        ))}
      </div>

      {/* Control Panel (Filters and Search) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-card border border-card-border p-4 rounded-xl">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Search chapters..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-background border border-card-border rounded-lg py-2 pl-9 pr-4 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
          />
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e: any) => setStatusFilter(e.target.value)}
            className="w-full bg-background border border-card-border rounded-lg py-2 px-3 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
          >
            <option value="All">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress (&lt;50% Score)</option>
            <option value="Completed">Completed (&ge;50% Score)</option>
          </select>
        </div>

        {/* Class Filter */}
        <div>
          <select
            value={classFilter}
            onChange={(e: any) => setClassFilter(e.target.value)}
            className="w-full bg-background border border-card-border rounded-lg py-2 px-3 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
          >
            <option value="All">All Classes (NCERT)</option>
            <option value="Class 11">Class 11 NCERT</option>
            <option value="Class 12">Class 12 NCERT</option>
          </select>
        </div>
      </div>

      {/* Chapter Grid */}
      {filteredChapters.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChapters.map((chapter) => {
            const stats = getChapterStats(chapter.id);
            return (
              <div 
                key={chapter.id} 
                className="bg-card border border-card-border rounded-xl p-5 flex flex-col justify-between card-hover hover:border-primary/30"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[10px] font-bold text-muted bg-background border border-card-border px-2 py-0.5 rounded">
                      {chapter.class}
                    </span>
                    
                    {/* Status Badge */}
                    {stats.status === 'Completed' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <CheckCircle className="w-3 h-3" />
                        <span>{stats.text}</span>
                      </span>
                    )}
                    {stats.status === 'In Progress' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        <AlertCircle className="w-3 h-3" />
                        <span>{stats.text}</span>
                      </span>
                    )}
                    {stats.status === 'Not Started' && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted bg-card-border/40 px-2 py-0.5 rounded-full border border-card-border">
                        <span>{stats.text}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold leading-snug line-clamp-2 h-10 select-text" title={chapter.name}>
                    {chapter.name}
                  </h3>

                  {/* 3 Tests Pill Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {[1, 2, 3].map(tNo => {
                      const tStats = getTestStats(chapter.id, tNo);
                      let bgClass = 'bg-card-border/30 text-muted';
                      let dotColor = 'bg-neutral-400 dark:bg-neutral-600';
                      
                      if (tStats.status === 'Completed') {
                        bgClass = 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400';
                        dotColor = 'bg-emerald-500';
                      } else if (tStats.status === 'In Progress') {
                        bgClass = 'bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400';
                        dotColor = 'bg-amber-500';
                      } else {
                        bgClass = 'bg-background border border-card-border text-muted hover:border-muted-foreground/30';
                      }
                      
                      return (
                        <div 
                          key={tNo} 
                          className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold transition-all ${bgClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                          <span>T{tNo}: {tStats.status === 'Not Started' ? 'Start' : `${tStats.lastScore}%`}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-card-border/60 pt-4 mt-4 flex items-center justify-between">
                  <span className="text-xs text-muted font-medium">
                    {chapter.total_questions} Questions
                  </span>

                  <button
                    onClick={() => handleOpenLaunchModal(chapter)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary/10 hover:bg-primary hover:text-white text-primary text-xs font-bold rounded-lg transition-all"
                  >
                    {stats.status === 'Not Started' ? (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>Start Test</span>
                      </>
                    ) : (
                      <>
                        <RotateCcw className="w-3 h-3" />
                        <span>Retake Test</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-card border border-card-border rounded-xl space-y-2">
          <BookOpen className="w-10 h-10 text-muted mx-auto" />
          <p className="font-bold text-sm">No chapters match your filters</p>
          <p className="text-xs text-muted">Try resetting search or filters</p>
        </div>
      )}

      {/* Confirmation Modal */}
      {selectedChapterForTest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card border border-card-border rounded-2xl w-full max-w-md p-6 space-y-6 relative shadow-xl">
            <button 
              onClick={() => setSelectedChapterForTest(null)}
              className="absolute right-4 top-4 p-1 rounded-lg hover:bg-card-border text-muted"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2">
              <div className="inline-flex p-2 bg-primary/10 text-primary rounded-xl">
                <Timer className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold">Launch Timed Chapter Test</h3>
              <p className="text-sm text-muted">You are about to start a chapter-wise MCQ quiz.</p>
            </div>

            {/* Test Paper Selection */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold text-muted uppercase tracking-wider block">Select Test Paper</span>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map(tNo => {
                  const tStats = getTestStats(selectedChapterForTest.id, tNo);
                  const isSelected = selectedTestNo === tNo;
                  
                  let borderClass = isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-card-border hover:border-muted-foreground/30';
                  let bgClass = isSelected ? 'bg-primary/5' : 'bg-background';
                  let statusText = 'Not Started';
                  let statusColor = 'text-muted';
                  
                  if (tStats.status === 'Completed') {
                    statusText = `Done (${tStats.lastScore}%)`;
                    statusColor = 'text-emerald-500 font-bold';
                  } else if (tStats.status === 'In Progress') {
                    statusText = `Review (${tStats.lastScore}%)`;
                    statusColor = 'text-amber-500 font-bold';
                  }
                  
                  return (
                    <button
                      key={tNo}
                      type="button"
                      onClick={() => setSelectedTestNo(tNo)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all ${borderClass} ${bgClass}`}
                    >
                      <span className="text-xs font-black">Test {tNo}</span>
                      <span className={`text-[9px] mt-1 ${statusColor}`}>{statusText}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-background border border-card-border p-4 rounded-xl space-y-2.5 text-xs font-medium">
              <div className="flex justify-between">
                <span className="text-muted">Chapter:</span>
                <span className="font-bold text-right max-w-[70%] truncate" title={selectedChapterForTest.name}>
                  {selectedChapterForTest.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Selected Paper:</span>
                <span className="font-bold text-primary">Test {selectedTestNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Questions Count:</span>
                <span className="font-bold">45 Questions</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Time Limit:</span>
                <span className="font-bold text-primary">45 Minutes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Negative Marking:</span>
                <span className="font-bold text-red-500">None (Chapter Practice)</span>
              </div>
            </div>

            <div className="p-3 bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs rounded-xl flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <p>The timer will auto-submit when it reaches 0:00. Once started, you cannot pause or change answers after submission.</p>
            </div>

            <div className="flex gap-4 pt-2">
              <button
                onClick={() => handleStartTest(selectedChapterForTest, selectedTestNo)}
                disabled={startingTest}
                className="flex-1 py-3 bg-primary text-white text-sm font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <span>{startingTest ? 'Preparing Quiz...' : 'Start Timer Now'}</span>
                <Play className="w-3.5 h-3.5 fill-white" />
              </button>
              <button
                onClick={() => setSelectedChapterForTest(null)}
                className="px-4 py-3 bg-card-border/50 hover:bg-card-border text-sm font-bold rounded-xl transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ChaptersPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-muted space-y-4">
        <HelpCircle className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Loading chapter catalog...</p>
      </div>
    }>
      <ChaptersContent />
    </Suspense>
  );
}
