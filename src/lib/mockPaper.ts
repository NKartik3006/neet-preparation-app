import { Chapter } from './chaptersData';

export interface MockQuestionMeta {
  id: number;
  chapter_id: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export const MOCK_DISTRIBUTION = {
  physics: { subjectId: 1, easy: 14, medium: 22, hard: 9, total: 45 },
  chemistry: { subjectId: 2, easy: 14, medium: 22, hard: 9, total: 45 },
  biology: { subjectId: 3, easy: 27, medium: 45, hard: 18, total: 90 },
} as const;

export const TOTAL_MOCK_QUESTIONS = 180;

/**
 * Fisher-Yates shuffle returning a new array without mutating the input.
 */
export function shuffleArray<T>(array: readonly T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Select questions for a single subject matching the target Easy/Medium/Hard counts,
 * falling back to remaining questions in the subject pool if any difficulty bucket is short.
 */
export function selectMockQuestions<T extends MockQuestionMeta>(
  pool: readonly T[],
  easyCount: number,
  mediumCount: number,
  hardCount: number
): T[] {
  const totalNeeded = easyCount + mediumCount + hardCount;
  const easy = shuffleArray(pool.filter((q) => q.difficulty === 'Easy'));
  const medium = shuffleArray(pool.filter((q) => q.difficulty === 'Medium'));
  const hard = shuffleArray(pool.filter((q) => q.difficulty === 'Hard'));

  const selected: T[] = [
    ...easy.slice(0, easyCount),
    ...medium.slice(0, mediumCount),
    ...hard.slice(0, hardCount),
  ];

  if (selected.length < totalNeeded) {
    const selectedIds = new Set(selected.map((q) => q.id));
    const remaining = shuffleArray(pool.filter((q) => !selectedIds.has(q.id)));
    selected.push(...remaining.slice(0, totalNeeded - selected.length));
  }

  return shuffleArray(selected);
}

/**
 * Assemble a 180-question NEET mock paper ordered as:
 * Indices 0-44: Physics (45Q: 14 Easy, 22 Medium, 9 Hard)
 * Indices 45-89: Chemistry (45Q: 14 Easy, 22 Medium, 9 Hard)
 * Indices 90-179: Biology (90Q: 27 Easy, 45 Medium, 18 Hard)
 */
export function buildMockPaper<T extends MockQuestionMeta>(
  questions: readonly T[],
  chapters: readonly Chapter[]
): T[] {
  if (!questions || questions.length === 0) {
    throw new Error('No questions found in the database. Please verify that your seed data is populated.');
  }

  const chaptersMap = new Map(chapters.map((c) => [c.id, c]));
  const phyQs: T[] = [];
  const cheQs: T[] = [];
  const bioQs: T[] = [];

  for (const q of questions) {
    const ch = chaptersMap.get(q.chapter_id);
    if (!ch) continue;
    if (ch.subject_id === MOCK_DISTRIBUTION.physics.subjectId) phyQs.push(q);
    else if (ch.subject_id === MOCK_DISTRIBUTION.chemistry.subjectId) cheQs.push(q);
    else if (ch.subject_id === MOCK_DISTRIBUTION.biology.subjectId) bioQs.push(q);
  }

  if (
    phyQs.length < MOCK_DISTRIBUTION.physics.total ||
    cheQs.length < MOCK_DISTRIBUTION.chemistry.total ||
    bioQs.length < MOCK_DISTRIBUTION.biology.total
  ) {
    throw new Error(
      `Insufficient questions to assemble a 180-question mock test (Physics: ${phyQs.length}/45, Chemistry: ${cheQs.length}/45, Biology: ${bioQs.length}/90).`
    );
  }

  const selectedPhysics = selectMockQuestions(
    phyQs,
    MOCK_DISTRIBUTION.physics.easy,
    MOCK_DISTRIBUTION.physics.medium,
    MOCK_DISTRIBUTION.physics.hard
  );
  const selectedChemistry = selectMockQuestions(
    cheQs,
    MOCK_DISTRIBUTION.chemistry.easy,
    MOCK_DISTRIBUTION.chemistry.medium,
    MOCK_DISTRIBUTION.chemistry.hard
  );
  const selectedBiology = selectMockQuestions(
    bioQs,
    MOCK_DISTRIBUTION.biology.easy,
    MOCK_DISTRIBUTION.biology.medium,
    MOCK_DISTRIBUTION.biology.hard
  );

  const mockPaper = [...selectedPhysics, ...selectedChemistry, ...selectedBiology];
  if (mockPaper.length !== TOTAL_MOCK_QUESTIONS) {
    throw new Error(`Expected ${TOTAL_MOCK_QUESTIONS} mock questions, but built ${mockPaper.length}.`);
  }

  return mockPaper;
}

