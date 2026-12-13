'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/store/quizStore';
import { useUserStore } from '@/store/userStore';
import { 
  Timer, 
  ChevronLeft, 
  ChevronRight, 
  CornerDownLeft, 
  Flag,
  HelpCircle,
  AlertTriangle,
  Info,
  CheckCircle2
} from 'lucide-react';

export default function QuizEngine() {
  const router = useRouter();
  const { user } = useUserStore();
  const {
    isQuizActive,
    quizType,
    chapter,
    questions,
    currentQuestionIndex,
    selectedAnswers,
    timeLeft,
    isSubmitted,
    setAnswer,
    skipQuestion,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    tickTimer,
    submitQuiz
  } = useQuizStore();

  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 1. Redirect if no active quiz
  useEffect(() => {
    if (!isQuizActive || questions.length === 0) {
      router.push('/chapters');
    }
  }, [isQuizActive, questions, router]);

  // 2. Quiz Timer countdown
  useEffect(() => {
    if (!isQuizActive) return;
    const interval = setInterval(() => {
      tickTimer();
    }, 1000);
    return () => clearInterval(interval);
  }, [isQuizActive, tickTimer]);

  // 3. Auto-submit when timer expires
  useEffect(() => {
    if (isQuizActive && timeLeft === 0 && !isSubmitted) {
      handleAutoSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, isQuizActive, isSubmitted]);

  // 4. Keyboard Navigation Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isQuizActive || confirmSubmitOpen) return;

      const q = questions[currentQuestionIndex];
      if (!q) return;

      if (e.key.toLowerCase() === 'a') setAnswer(q.id, 0);
      if (e.key.toLowerCase() === 'b') setAnswer(q.id, 1);
      if (e.key.toLowerCase() === 'c') setAnswer(q.id, 2);
      if (e.key.toLowerCase() === 'd') setAnswer(q.id, 3);
      if (e.key === 'ArrowRight') nextQuestion();
      if (e.key === 'ArrowLeft') prevQuestion();
      if (e.key === 'Escape') skipQuestion(q.id);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isQuizActive, questions, currentQuestionIndex, setAnswer, nextQuestion, prevQuestion, skipQuestion, confirmSubmitOpen]);

  if (!isQuizActive || questions.length === 0 || !user) {
    return null;
  }

  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = Object.keys(selectedAnswers).filter(
    (key) => selectedAnswers[Number(key)] !== undefined && selectedAnswers[Number(key)] !== -1
  ).length;
  
  const skippedCount = Object.keys(selectedAnswers).filter(
    (key) => selectedAnswers[Number(key)] === -1
  ).length;

  const progressPercent = Math.round(((currentQuestionIndex + 1) / questions.length) * 100);

  // Time format helper
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleAutoSubmit = async () => {
    setSubmitting(true);
    try {
      const summary = await submitQuiz(user.id);
      if (summary) {
        if (summary.type === 'chapter') {
          router.push(`/results?id=${summary.attemptId}&type=chapter`);
        } else {
          router.push(`/results?id=${summary.mockId}&type=mock`);
        }
      }
    } catch (e) {
      console.error(e);
      setSubmitting(false);
    }
  };

  const handleManualSubmit = async () => {
    setConfirmSubmitOpen(false);
    setSubmitting(true);
    try {
      const summary = await submitQuiz(user.id);
      if (summary) {
        if (summary.type === 'chapter') {
          router.push(`/results?id=${summary.attemptId}&type=chapter`);
        } else {
          router.push(`/results?id=${summary.mockId}&type=mock`);
        }
      }
    } catch (e) {
      console.error(e);
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* 1. Header Bar */}
      <header className="sticky top-0 bg-card border-b border-card-border px-6 py-4 flex items-center justify-between z-15 shadow-sm">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-white bg-primary px-2 py-0.5 rounded uppercase tracking-wider">
              {quizType === 'mock' ? 'NEET Mock' : 'NCERT Practice'}
            </span>
            <span className="text-xs text-muted font-bold truncate">
              {quizType === 'chapter' ? chapter?.class : 'Full Syllabus'}
            </span>
          </div>
          <h2 className="text-sm md:text-base font-black truncate mt-1">
            {quizType === 'chapter' ? chapter?.name : '180Q Grand Mock Test'}
          </h2>
        </div>

        {/* Timer Container */}
        <div className="flex items-center gap-6 shrink-0">
          <div className={`flex items-center gap-2 px-4 py-2 border rounded-xl font-mono text-sm md:text-base font-bold ${
            timeLeft < 60 ? 'bg-red-500/10 border-red-500/30 text-red-500 animate-pulse' : 'bg-background border-card-border text-foreground'
          }`}>
            <Timer className="w-5 h-5 shrink-0" />
            <span>{formatTime(timeLeft)}</span>
          </div>

          <button
            onClick={() => setConfirmSubmitOpen(true)}
            className="px-4 py-2 bg-red-500 text-white text-xs md:text-sm font-bold rounded-xl hover:bg-red-600 transition-colors"
          >
            Submit Test
          </button>
        </div>
      </header>

      {/* Progress Indicator */}
      <div className="w-full h-1 bg-card-border/50">
        <div 
          className="h-full bg-primary transition-all duration-300" 
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 2. Main Content Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 p-6 max-w-7xl w-full mx-auto">
        
        {/* Left Side: Question Grid Navigator */}
        <div className="lg:col-span-1 bg-card border border-card-border rounded-2xl p-5 h-[calc(100vh-12rem)] flex flex-col justify-between overflow-hidden order-last lg:order-first">
          <div className="space-y-4 flex-1 overflow-y-auto">
            <div>
              <h3 className="text-xs font-bold text-muted uppercase tracking-wider">Navigator</h3>
              <p className="text-[10px] text-muted font-medium mt-1">
                {answeredCount} Answered | {skippedCount} Skipped | {questions.length - answeredCount - skippedCount} Remainder
              </p>
            </div>

            {/* Dots grid */}
            <div className="grid grid-cols-5 gap-2 pt-2">
              {questions.map((q, idx) => {
                const answer = selectedAnswers[q.id];
                const isCurrent = idx === currentQuestionIndex;
                const isAnswered = answer !== undefined && answer !== -1;
                const isSkipped = answer === -1;

                let dotColor = 'border-card-border hover:border-muted text-muted';
                if (isAnswered) {
                  dotColor = 'bg-primary border-primary text-white font-bold';
                } else if (isSkipped) {
                  dotColor = 'bg-amber-500/10 border-amber-500/30 text-amber-500 font-bold';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => goToQuestion(idx)}
                    className={`aspect-square flex items-center justify-center text-xs font-semibold rounded-lg border transition-all ${dotColor} ${
                      isCurrent ? 'ring-2 ring-primary ring-offset-2 dark:ring-offset-card' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Keyboard Info panel */}
          <div className="hidden lg:block pt-4 border-t border-card-border mt-4 text-[10px] text-muted space-y-1.5 font-medium bg-background/50 p-2.5 rounded-xl">
            <span className="font-bold flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>Keyboard Shortcuts</span>
            </span>
            <div className="flex justify-between">
              <span>Select Options:</span>
              <kbd className="px-1.5 py-0.5 bg-card border rounded font-mono font-bold">A</kbd>
              <kbd className="px-1.5 py-0.5 bg-card border rounded font-mono font-bold">B</kbd>
              <kbd className="px-1.5 py-0.5 bg-card border rounded font-mono font-bold">C</kbd>
              <kbd className="px-1.5 py-0.5 bg-card border rounded font-mono font-bold">D</kbd>
            </div>
            <div className="flex justify-between">
              <span>Navigate:</span>
              <span><kbd className="px-1 bg-card border rounded font-mono font-bold">←</kbd> / <kbd className="px-1 bg-card border rounded font-mono font-bold">→</kbd></span>
            </div>
            <div className="flex justify-between">
              <span>Skip Question:</span>
              <kbd className="px-1 bg-card border rounded font-mono font-bold">Esc</kbd>
            </div>
          </div>
        </div>

        {/* Right Side: Active Question Display */}
        <div className="lg:col-span-3 flex flex-col justify-between h-[calc(100vh-12rem)]">
          {/* Question Box */}
          <div className="bg-card border border-card-border rounded-2xl p-6 md:p-8 space-y-8 flex-1 overflow-y-auto">
            {/* Question Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {quizType === 'mock' && (
                  <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase ${
                    currentQuestionIndex < 45 ? 'bg-blue-500/10 text-blue-500' :
                    currentQuestionIndex < 90 ? 'bg-amber-500/10 text-amber-500' :
                    'bg-emerald-500/10 text-emerald-500'
                  }`}>
                    {currentQuestionIndex < 45 ? 'Physics' :
                     currentQuestionIndex < 90 ? 'Chemistry' :
                     'Biology'}
                  </span>
                )}
                
                <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase ${
                  currentQuestion.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                  currentQuestion.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                  'bg-red-500/10 text-red-500 border border-red-500/20'
                }`}>
                  {currentQuestion.difficulty}
                </span>
              </div>
              
              {currentQuestion.year_asked && (
                <span className="text-[10px] font-bold text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded">
                  NEET {currentQuestion.year_asked} PYQ
                </span>
              )}
            </div>

            <div className="space-y-4">
              <span className="text-xs font-bold text-muted uppercase">Question {currentQuestionIndex + 1} of {questions.length}</span>
              <h1 className="text-base md:text-lg font-bold leading-relaxed text-foreground select-text whitespace-pre-line">
                {currentQuestion.question_text}
              </h1>
            </div>

            {/* Options list */}
            <div className="grid grid-cols-1 gap-3">
              {[
                { label: 'A', text: currentQuestion.option_a, index: 0 },
                { label: 'B', text: currentQuestion.option_b, index: 1 },
                { label: 'C', text: currentQuestion.option_c, index: 2 },
                { label: 'D', text: currentQuestion.option_d, index: 3 }
              ].map((opt) => {
                const isSelected = selectedAnswers[currentQuestion.id] === opt.index;
                return (
                  <button
                    key={opt.label}
                    onClick={() => setAnswer(currentQuestion.id, opt.index)}
                    className={`flex items-start text-left p-4 rounded-xl border text-sm font-semibold transition-all ${
                      isSelected 
                        ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                        : 'border-card-border hover:bg-card-border/30'
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center mr-3 text-xs border ${
                      isSelected ? 'bg-primary border-primary text-white' : 'border-card-border bg-background text-muted'
                    }`}>
                      {opt.label}
                    </span>
                    <span className="flex-1 mt-0.5 select-text">{opt.text}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls Footer */}
          <div className="flex items-center justify-between mt-4">
            <button
              onClick={prevQuestion}
              disabled={currentQuestionIndex === 0}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-card hover:bg-card-border/50 border border-card-border text-xs md:text-sm font-bold rounded-xl transition-colors disabled:opacity-30 disabled:hover:bg-card"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={() => skipQuestion(currentQuestion.id)}
              className="px-4 py-2.5 text-xs text-muted hover:text-foreground font-bold"
            >
              Skip Question
            </button>

            {currentQuestionIndex < questions.length - 1 ? (
              <button
                onClick={nextQuestion}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-primary text-white text-xs md:text-sm font-bold rounded-xl hover:opacity-90 transition-opacity"
              >
                <span>Save & Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setConfirmSubmitOpen(true)}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-red-500 text-white text-xs md:text-sm font-bold rounded-xl hover:bg-red-600 transition-colors"
              >
                <span>Finish Exam</span>
                <CornerDownLeft className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>

      </div>

      {/* Confirmation Modal */}
      {confirmSubmitOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card border border-card-border rounded-2xl w-full max-w-md p-6 space-y-6 relative shadow-xl">
            <div className="space-y-2 text-center">
              <div className="inline-flex p-3 bg-red-500/10 text-red-500 rounded-full mx-auto">
                <AlertTriangle className="w-6 h-6 animate-bounce" />
              </div>
              <h3 className="text-lg font-bold">Submit Your Test?</h3>
              <p className="text-sm text-muted">Are you sure you want to end and submit this exam?</p>
            </div>

            <div className="bg-background border border-card-border p-4 rounded-xl space-y-2 text-xs font-semibold">
              <div className="flex justify-between">
                <span className="text-muted">Total Questions:</span>
                <span>{questions.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Questions Answered:</span>
                <span className="text-primary">{answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Questions Skipped:</span>
                <span className="text-amber-500">{skippedCount + (questions.length - answeredCount - skippedCount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Remaining Time:</span>
                <span>{formatTime(timeLeft)}</span>
              </div>
            </div>

            <div className="flex gap-4 pt-2">
              <button
                onClick={handleManualSubmit}
                disabled={submitting}
                className="flex-1 py-3 bg-red-500 text-white text-sm font-bold rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Yes, Submit Exam'}
              </button>
              <button
                onClick={() => setConfirmSubmitOpen(false)}
                className="px-4 py-3 bg-card-border/50 hover:bg-card-border text-sm font-bold rounded-xl transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auto-Submitting overlay */}
      {submitting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/90 text-foreground space-y-4">
          <HelpCircle className="w-12 h-12 text-primary animate-spin" />
          <p className="text-sm font-bold tracking-wide animate-pulse">Calculating score & preparing review...</p>
        </div>
      )}
    </div>
  );
}
