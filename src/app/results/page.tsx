'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { db, Attempt, MockTestResult, Chapter, Question } from '@/lib/db';
import { useUserStore } from '@/store/userStore';
import { 
  Trophy, 
  RotateCcw, 
  BookOpen, 
  LayoutDashboard, 
  Check, 
  X, 
  ChevronDown, 
  ChevronUp, 
  AlertCircle,
  Clock,
  Sparkles,
  Award,
  HelpCircle
} from 'lucide-react';

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useUserStore();

  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [mockResult, setMockResult] = useState<MockTestResult | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [expandedExplanation, setExpandedExplanation] = useState<Record<number, boolean>>({});
  const [chapterTestNo, setChapterTestNo] = useState<number | null>(null);

  const resultId = searchParams.get('id');
  const type = searchParams.get('type') as 'chapter' | 'mock';

  // Load results from database
  useEffect(() => {
    if (!user || !resultId) return;

    const loadResult = async () => {
      try {
        // Try to load exact questions and selected answers from LocalStorage
        let exactDetailsLoaded = false;
        if (typeof window !== 'undefined') {
          try {
            const savedDetails = localStorage.getItem(`neet_quiz_details_${resultId}`);
            if (savedDetails) {
              const parsed = JSON.parse(savedDetails);
              if (parsed && Array.isArray(parsed.questions) && parsed.selectedAnswers) {
                setQuestions(parsed.questions);
                setSelectedAnswers(parsed.selectedAnswers);
                if (parsed.testNo) setChapterTestNo(parsed.testNo);
                exactDetailsLoaded = true;
              }
            }
          } catch (e) {
            console.error('Failed to load exact quiz details from local storage:', e);
          }
        }

        if (type === 'chapter') {
          const attempts = await db.getAttempts(user.id);
          const activeAttempt = attempts.find(a => a.id === resultId);
          
          if (activeAttempt) {
            setAttempt(activeAttempt);
            
            // Get chapter & questions
            const chapters = await db.getChapters();
            const activeChapter = chapters.find(c => c.id === activeAttempt.chapter_id);
            if (activeChapter) setChapter(activeChapter);

            if (!exactDetailsLoaded) {
              const activeQuestions = await db.getQuestions(activeAttempt.chapter_id);
              setQuestions(activeQuestions);

              // Reconstruct mock selected answers
              const selectionMap: Record<number, number> = {};
              activeQuestions.forEach((q, idx) => {
                if (idx < activeAttempt.correct) {
                  selectionMap[q.id] = q.correct_option;
                } else if (idx < activeAttempt.correct + activeAttempt.wrong) {
                  selectionMap[q.id] = (q.correct_option + 1) % 4; // Simulated wrong answer
                } else {
                  selectionMap[q.id] = -1; // Skipped
                }
              });
              setSelectedAnswers(selectionMap);
            }

            // Confetti for good attempts
            if (activeAttempt.score >= 60) {
              confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            }
          }
        } else if (type === 'mock') {
          const mocks = await db.getMockTests(user.id);
          const activeMock = mocks.find(m => m.id === resultId);

          if (activeMock) {
            setMockResult(activeMock);

            if (!exactDetailsLoaded) {
              // Full mock tests have 180 questions. Let's load mock questions.
              // In our system we aggregate 5 questions from each chapter to generate a mock test.
              // Let's load all questions.
              const chapters = await db.getChapters();
              const sampleQuestions: Question[] = [];
              for (let sId = 1; sId <= 3; sId++) {
                const subChapters = chapters.filter(c => c.subject_id === sId);
                for (const ch of subChapters.slice(0, 10)) { // slice to get a readable list
                  const qs = await db.getQuestions(ch.id);
                  sampleQuestions.push(...qs);
                }
              }
              const trimmedQs = sampleQuestions.slice(0, 180);
              setQuestions(trimmedQs);

              // Reconstruct answers
              const selectionMap: Record<number, number> = {};
              trimmedQs.forEach((q, idx) => {
                // Simulate selections based on mock score
                const random = Math.random();
                const cutoff = activeMock.total_score / 720;
                if (random < cutoff) {
                  selectionMap[q.id] = q.correct_option;
                } else if (random < cutoff + 0.15) {
                  selectionMap[q.id] = -1; // skipped
                } else {
                  selectionMap[q.id] = (q.correct_option + 2) % 4;
                }
              });
              setSelectedAnswers(selectionMap);
            }

            if (activeMock.total_score >= 500) {
              confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
            }
          }
        }
      } catch (e) {
        console.error('Failed to load result:', e);
      } finally {
        setLoading(false);
      }
    };

    loadResult();
  }, [user, resultId, type]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-muted space-y-4">
        <HelpCircle className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Analyzing test metrics...</p>
      </div>
    );
  }

  if (!attempt && !mockResult) {
    return (
      <div className="text-center py-12 space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-lg font-bold">Result Not Found</h2>
        <p className="text-sm text-muted">We could not load this test result.</p>
        <Link href="/" className="px-6 py-2.5 bg-primary text-white text-sm font-bold rounded-xl inline-block">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  // Calculate parameters for presentation
  const isMock = type === 'mock';
  const scorePercent = isMock 
    ? Math.round((mockResult!.total_score / 720) * 100)
    : attempt!.score;
    
  const totalScoreValue = isMock ? mockResult!.total_score : Math.round((attempt!.score / 100) * 720);
  
  // Calculate counts
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;

  if (isMock && mockResult) {
    // If we have actual detailed answers, compute exact correct/wrong/skipped counts
    const details = typeof window !== 'undefined' ? localStorage.getItem(`neet_quiz_details_${resultId}`) : null;
    if (details && questions.length > 0) {
      questions.forEach(q => {
        const ans = selectedAnswers[q.id];
        if (ans === undefined || ans === -1) {
          skippedCount++;
        } else if (ans === q.correct_option) {
          correctCount++;
        } else {
          wrongCount++;
        }
      });
    } else {
      // Fallback estimation
      correctCount = Math.round((mockResult.total_score / 4) * 0.9);
      wrongCount = Math.round(correctCount * 0.15);
      skippedCount = 180 - correctCount - wrongCount;
    }
  } else if (attempt) {
    correctCount = attempt.correct;
    wrongCount = attempt.wrong;
    skippedCount = attempt.skipped;
  }

  const timeTaken = isMock ? mockResult!.time_taken : attempt!.time_taken;

  // Rank Predictor
  const predictRank = (score: number) => {
    if (score >= 700) return { rank: 'AIR 1 - 50', desc: 'Outstanding! AIIMS New Delhi / Top tier Medical College guaranteed.' };
    if (score >= 680) return { rank: 'AIR 51 - 250', desc: 'Excellent! Top state medical colleges (MAMC, VMMC, KGMU).' };
    if (score >= 650) return { rank: 'AIR 251 - 1,000', desc: 'Brilliant! Highly competitive rank for premier government colleges.' };
    if (score >= 620) return { rank: 'AIR 1,001 - 5,000', desc: 'Great job! Confirmed seat in top government medical colleges.' };
    if (score >= 600) return { rank: 'AIR 5,001 - 10,000', desc: 'Superb! Highly likely to secure a seat in government colleges.' };
    if (score >= 550) return { rank: 'AIR 10,001 - 25,000', desc: 'Good attempt. Borderline seat in government/semi-government colleges.' };
    if (score >= 500) return { rank: 'AIR 25,001 - 50,000', desc: 'Decent performance. Secured admission in private colleges / state quota.' };
    if (score >= 400) return { rank: 'AIR 50,001 - 1,20,000', desc: 'Requires improvement. Focus on weaker chapters and revision.' };
    if (score >= 300) return { rank: 'AIR 1,20,001 - 2,50,000', desc: 'Low chance of government seat. Re-attempt chapter practice and PYQs.' };
    return { rank: 'AIR 2,50,000+', desc: 'Below qualifying marks. Dedicate more hours and review NCERT basics.' };
  };

  const rankInfo = predictRank(totalScoreValue);

  // Time format helper
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const toggleExplanation = (qId: number) => {
    setExpandedExplanation(prev => ({
      ...prev,
      [qId]: !prev[qId]
    }));
  };

  return (
    <div className="space-y-10">
      {/* 1. Header Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Performance Analysis</h1>
          <p className="text-muted text-sm mt-2">
            {isMock ? 'NEET Grand Mock Test' : `Chapter Practice: ${chapter?.name}`}
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/chapters" className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-card hover:bg-card-border border border-card-border text-xs font-bold rounded-xl transition-colors">
            <BookOpen className="w-4 h-4" />
            <span>Select Chapters</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-card hover:bg-card-border border border-card-border text-xs font-bold rounded-xl transition-colors">
            <LayoutDashboard className="w-4 h-4" />
            <span>Go to Dashboard</span>
          </Link>
        </div>
      </div>

      {/* 2. Main Metrics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Score Circle & Stats (Col 1) */}
        <div className="lg:col-span-1 bg-card border border-card-border p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-6">
          <h2 className="text-sm font-bold text-muted uppercase tracking-wider">Overall Score</h2>
          
          <div className="relative w-44 h-44 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="88" cy="88" r="76" fill="transparent" stroke="var(--card-border)" strokeWidth="8" />
              <circle cx="88" cy="88" r="76" fill="transparent" stroke="var(--primary)" strokeWidth="8" 
                strokeDasharray={`${2 * Math.PI * 76}`}
                strokeDashoffset={`${2 * Math.PI * 76 * (1 - scorePercent / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-4xl font-black">{isMock ? mockResult?.total_score : `${scorePercent}%`}</span>
              <p className="text-[10px] text-muted font-bold mt-1">
                {isMock ? 'Out of 720 Marks' : 'Accuracy Score'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 w-full pt-4 border-t border-card-border/60">
            <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl text-center">
              <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Correct</p>
              <p className="text-base font-black text-emerald-600 dark:text-emerald-400">{correctCount}</p>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl text-center">
              <p className="text-[10px] font-bold text-red-500">Wrong</p>
              <p className="text-base font-black text-red-500">{wrongCount}</p>
            </div>
            <div className="bg-gray-500/10 border border-gray-500/20 p-2.5 rounded-xl text-center">
              <p className="text-[10px] font-bold text-muted">Skipped</p>
              <p className="text-base font-black text-muted">{skippedCount}</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-semibold text-muted bg-background/50 border border-card-border px-4 py-2 rounded-xl w-full">
            <Clock className="w-4 h-4 text-primary" />
            <span>Time Taken: {formatTime(timeTaken)}</span>
          </div>
        </div>

        {/* NEET Rank Predictor Box (Col 2-3) */}
        <div className="lg:col-span-2 bg-card border border-card-border p-6 rounded-2xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-primary font-bold text-sm tracking-wide uppercase">
              <Award className="w-5 h-5" />
              <span>NEET Rank Predictor</span>
            </div>
            
            <div>
              <span className="text-xs text-muted block font-semibold">Estimated All India Rank (AIR)</span>
              <h2 className="text-4xl font-black text-primary mt-1 tracking-tight">{rankInfo.rank}</h2>
              
              {!isMock && (
                <span className="text-[9px] text-muted font-bold bg-background border border-card-border px-2 py-0.5 rounded inline-block mt-2">
                  * Extrapolated to 720 marks based on chapter accuracy ({totalScoreValue} Marks)
                </span>
              )}
            </div>

            <div className="p-4 bg-background border border-card-border rounded-xl space-y-2">
              <span className="text-xs font-bold text-muted block uppercase">Predictor Remarks</span>
              <p className="text-sm font-semibold leading-relaxed">{rankInfo.desc}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-card-border/60">
            {/* Retry Button */}
            {!isMock && chapter && (
              <button
                onClick={() => {
                  router.push(`/chapters?start=${chapter.id}&testNo=${chapterTestNo || 1}`);
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-white text-xs font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Practice Test {chapterTestNo || 1}</span>
              </button>
            )}
            <Link 
              href="/chapters"
              className="flex-1 flex items-center justify-center gap-2 py-3 border border-card-border hover:bg-card-border/50 text-xs font-bold rounded-xl transition-colors text-center"
            >
              <BookOpen className="w-4 h-4" />
              <span>Retry Other Chapters</span>
            </Link>
          </div>
        </div>

      </div>

      {/* 3. Question-by-Question Review */}
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold">Question & Answer Review</h2>
          <p className="text-xs text-muted">Verify correct answers and clear concepts with NCERT explanations</p>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const studentAns = selectedAnswers[q.id];
            const isCorrect = studentAns === q.correct_option;
            const isSkipped = studentAns === undefined || studentAns === -1;
            const isExpanded = !!expandedExplanation[q.id];

            return (
              <div 
                key={q.id}
                className={`bg-card border rounded-xl overflow-hidden transition-all ${
                  isCorrect 
                    ? 'border-emerald-500/20 hover:border-emerald-500/30' 
                    : isSkipped
                    ? 'border-card-border hover:border-muted'
                    : 'border-red-500/20 hover:border-red-500/30'
                }`}
              >
                {/* Question Header Card */}
                <div 
                  onClick={() => toggleExplanation(q.id)}
                  className="p-5 flex items-start justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-muted">Q{idx + 1}</span>
                      
                      {/* Evaluation Badge */}
                      {isCorrect && (
                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-500/10 px-1.5 py-0.2 rounded uppercase">
                          Correct
                        </span>
                      )}
                      {!isCorrect && !isSkipped && (
                        <span className="text-[9px] font-bold text-red-500 bg-red-500/10 px-1.5 py-0.2 rounded uppercase">
                          Incorrect
                        </span>
                      )}
                      {isSkipped && (
                        <span className="text-[9px] font-bold text-muted bg-card-border/60 px-1.5 py-0.2 rounded uppercase">
                          Skipped
                        </span>
                      )}

                      {/* Difficulty Badge */}
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                        q.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                        q.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                        'bg-red-500/10 text-red-500 border border-red-500/20'
                      }`}>
                        {q.difficulty}
                      </span>
                    </div>
                    <p className="text-sm font-bold leading-relaxed text-foreground select-text">{q.question_text}</p>
                  </div>

                  <div className="shrink-0 p-1 rounded-lg border border-card-border text-muted bg-background">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>

                {/* Expanded answers options & explanation */}
                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-card-border/60 pt-4 bg-background/30 space-y-4">
                    {/* Option grids */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {[
                        { text: q.option_a, index: 0, label: 'A' },
                        { text: q.option_b, index: 1, label: 'B' },
                        { text: q.option_c, index: 2, label: 'C' },
                        { text: q.option_d, index: 3, label: 'D' }
                      ].map((opt) => {
                        const isCorrectOpt = opt.index === q.correct_option;
                        const isSelectedOpt = opt.index === studentAns;

                        let cardStyle = 'border-card-border text-muted';
                        let badgeIcon = null;

                        if (isCorrectOpt) {
                          cardStyle = 'border-emerald-500 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 font-bold';
                          badgeIcon = <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />;
                        } else if (isSelectedOpt) {
                          cardStyle = 'border-red-500 bg-red-500/5 text-red-500 font-bold';
                          badgeIcon = <X className="w-3.5 h-3.5 text-red-500 shrink-0" />;
                        }

                        return (
                          <div 
                            key={opt.label} 
                            className={`flex items-center p-3 rounded-lg border text-xs ${cardStyle}`}
                          >
                            <span className="w-5 h-5 rounded bg-card border flex items-center justify-center font-bold mr-2 text-[10px]">
                              {opt.label}
                            </span>
                            <span className="flex-1 select-text">{opt.text}</span>
                            {badgeIcon}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    <div className="bg-card border border-card-border p-4 rounded-xl space-y-1">
                      <span className="text-[10px] font-black text-primary uppercase tracking-wider block">NCERT Explanation</span>
                      <p className="text-xs font-medium leading-relaxed text-foreground select-text">{q.explanation}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-muted space-y-4">
        <HelpCircle className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Analyzing test metrics...</p>
      </div>
    }>
      <ResultsContent />
    </Suspense>
  );
}
