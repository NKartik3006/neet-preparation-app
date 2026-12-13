import { create } from 'zustand';
import { Chapter } from '@/lib/chaptersData';
import { Question } from '@/lib/questionsData';
import { db } from '@/lib/db';

interface QuizState {
  isQuizActive: boolean;
  quizType: 'chapter' | 'mock' | null;
  chapter: Chapter | null;
  questions: Question[];
  chapterTestNo: number | null; // 1, 2, or 3
  currentQuestionIndex: number;
  selectedAnswers: Record<number, number>; // questionId -> optionIndex (0-3), -1 for skipped
  timeLeft: number; // in seconds
  isSubmitted: boolean;
  timeSpent: number; // in seconds

  startChapterQuiz: (chapter: Chapter, questions: Question[], testNo: number) => void;
  startMockQuiz: (questions: Question[]) => void;
  setAnswer: (questionId: number, optionIndex: number) => void;
  skipQuestion: (questionId: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  goToQuestion: (index: number) => void;
  tickTimer: () => void;
  submitQuiz: (userId: string) => Promise<any>;
  resetQuiz: () => void;
}

export const useQuizStore = create<QuizState>((set, get) => ({
  isQuizActive: false,
  quizType: null,
  chapter: null,
  questions: [],
  chapterTestNo: null,
  currentQuestionIndex: 0,
  selectedAnswers: {},
  timeLeft: 0,
  isSubmitted: false,
  timeSpent: 0,

  startChapterQuiz: (chapter, questions, testNo) => {
    set({
      isQuizActive: true,
      quizType: 'chapter',
      chapter,
      questions,
      chapterTestNo: testNo,
      currentQuestionIndex: 0,
      selectedAnswers: {},
      timeLeft: 45 * 60, // 45 minutes
      isSubmitted: false,
      timeSpent: 0
    });
  },

  startMockQuiz: (questions) => {
    set({
      isQuizActive: true,
      quizType: 'mock',
      chapter: null,
      questions,
      currentQuestionIndex: 0,
      selectedAnswers: {},
      timeLeft: 200 * 60, // 3 hours 20 minutes (200 minutes)
      isSubmitted: false,
      timeSpent: 0
    });
  },

  setAnswer: (questionId, optionIndex) => {
    set((state) => ({
      selectedAnswers: {
        ...state.selectedAnswers,
        [questionId]: optionIndex
      }
    }));
  },

  skipQuestion: (questionId) => {
    set((state) => ({
      selectedAnswers: {
        ...state.selectedAnswers,
        [questionId]: -1
      }
    }));
  },

  nextQuestion: () => {
    const { currentQuestionIndex, questions } = get();
    if (currentQuestionIndex < questions.length - 1) {
      set({ currentQuestionIndex: currentQuestionIndex + 1 });
    }
  },

  prevQuestion: () => {
    const { currentQuestionIndex } = get();
    if (currentQuestionIndex > 0) {
      set({ currentQuestionIndex: currentQuestionIndex - 1 });
    }
  },

  goToQuestion: (index) => {
    const { questions } = get();
    if (index >= 0 && index < questions.length) {
      set({ currentQuestionIndex: index });
    }
  },

  tickTimer: () => {
    set((state) => {
      if (state.timeLeft <= 1) {
        return { timeLeft: 0, timeSpent: state.timeSpent + 1 };
      }
      return { timeLeft: state.timeLeft - 1, timeSpent: state.timeSpent + 1 };
    });
  },

  submitQuiz: async (userId) => {
    const { quizType, chapter, questions, selectedAnswers, timeSpent, isSubmitted } = get();
    if (isSubmitted) return null;

    set({ isSubmitted: true, isQuizActive: false });

    // Calculate score
    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    questions.forEach((q) => {
      const answer = selectedAnswers[q.id];
      if (answer === undefined || answer === -1) {
        skipped++;
      } else if (answer === q.correct_option) {
        correct++;
      } else {
        wrong++;
      }
    });

    if (quizType === 'chapter' && chapter) {
      // Score in chapter quiz is a percentage or positive count (typically 0-100%)
      const score = Math.round((correct / questions.length) * 100);

      // Save to database
      const attempt = await db.saveAttempt({
        user_id: userId,
        chapter_id: chapter.id,
        score,
        correct,
        wrong,
        skipped,
        time_taken: timeSpent
      });

      // Save details locally for review
      if (typeof window !== 'undefined') {
        try {
          const { chapterTestNo } = get();
          localStorage.setItem(`neet_quiz_details_${attempt.id}`, JSON.stringify({
            questions,
            selectedAnswers,
            testNo: chapterTestNo || 1
          }));
        } catch (e) {
          console.error('Failed to save attempt details locally:', e);
        }
      }

      return {
        type: 'chapter',
        score,
        correct,
        wrong,
        skipped,
        timeSpent,
        attemptId: attempt.id
      };
    } else if (quizType === 'mock') {
      // NEET Mock test scoring: +4 for correct, -1 for wrong, 0 for skipped
      // Let's divide questions by subjects:
      // Index 0-44: Physics (45Q)
      // Index 45-89: Chemistry (45Q)
      // Index 90-179: Biology (90Q)
      let phyCorrect = 0, phyWrong = 0;
      let cheCorrect = 0, cheWrong = 0;
      let bioCorrect = 0, bioWrong = 0;

      questions.forEach((q, idx) => {
        const answer = selectedAnswers[q.id];
        const isCorrect = answer === q.correct_option;
        const isWrong = answer !== undefined && answer !== -1 && !isCorrect;

        if (idx < 45) {
          // Physics
          if (isCorrect) phyCorrect++;
          if (isWrong) phyWrong++;
        } else if (idx < 90) {
          // Chemistry
          if (isCorrect) cheCorrect++;
          if (isWrong) cheWrong++;
        } else {
          // Biology
          if (isCorrect) bioCorrect++;
          if (isWrong) bioWrong++;
        }
      });

      const phyScore = Math.max(0, phyCorrect * 4 - phyWrong);
      const cheScore = Math.max(0, cheCorrect * 4 - cheWrong);
      const bioScore = Math.max(0, bioCorrect * 4 - bioWrong);
      const totalScore = phyScore + cheScore + bioScore; // Out of 720

      // Save mock test result
      const mockResult = await db.saveMockTest({
        user_id: userId,
        total_score: totalScore,
        phy_score: phyScore,
        che_score: cheScore,
        bio_score: bioScore,
        time_taken: timeSpent
      });

      // Save details locally for review
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`neet_quiz_details_${mockResult.id}`, JSON.stringify({
            questions,
            selectedAnswers
          }));
        } catch (e) {
          console.error('Failed to save mock test details locally:', e);
        }
      }

      return {
        type: 'mock',
        totalScore,
        phyScore,
        cheScore,
        bioScore,
        correct,
        wrong,
        skipped,
        timeSpent,
        mockId: mockResult.id
      };
    }

    return null;
  },

  resetQuiz: () => {
    set({
      isQuizActive: false,
      quizType: null,
      chapter: null,
      questions: [],
      chapterTestNo: null,
      currentQuestionIndex: 0,
      selectedAnswers: {},
      timeLeft: 0,
      isSubmitted: false,
      timeSpent: 0
    });
  }
}));
