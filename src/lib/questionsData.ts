import { Chapter } from './chaptersData';

export interface Question {
  id: number;
  chapter_id: number;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: number; // 0: A, 1: B, 2: C, 3: D
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  year_asked?: number | null;
}

/**
 * Filter questions for a specific chapter.
 * Used by the mock/local db layer.
 */
export async function generateQuestionsForChapter(chapter: Chapter): Promise<Question[]> {
  const all = await getAllQuestions();
  return all.filter(q => q.chapter_id === chapter.id);
}

/**
 * Get all questions.
 * Used for building full-length mock tests or loading everything.
 */
export async function getAllQuestions(): Promise<Question[]> {
  if (typeof window === 'undefined') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require('fs');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require('path');
    const jsonPath = path.join(process.cwd(), 'src', 'lib', 'questionsData.json');
    if (!fs.existsSync(jsonPath)) {
      return [];
    }
    const fileContent = fs.readFileSync(jsonPath, 'utf8');
    return JSON.parse(fileContent) as Question[];
  } else {
    const res = await fetch('/api/questions');
    if (!res.ok) throw new Error('Failed to fetch questions');
    return res.json() as Promise<Question[]>;
  }
}

