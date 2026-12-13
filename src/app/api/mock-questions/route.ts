import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { CHAPTERS } from '@/lib/chaptersData';
import { Question } from '@/lib/questionsData';
import { buildMockPaper, MockQuestionMeta, TOTAL_MOCK_QUESTIONS } from '@/lib/mockPaper';

export const dynamic = 'force-dynamic';

const SUPABASE_PAGE_SIZE = 1000;
let cachedFallbackQuestions: Question[] | null = null;

function getLocalFallbackQuestions(): Question[] | null {
  if (cachedFallbackQuestions) {
    return cachedFallbackQuestions;
  }

  const jsonPath = path.join(process.cwd(), 'src', 'lib', 'questionsData.json');
  if (!fs.existsSync(jsonPath)) {
    return null;
  }

  const fileContent = fs.readFileSync(jsonPath, 'utf8');
  cachedFallbackQuestions = JSON.parse(fileContent) as Question[];
  return cachedFallbackQuestions;
}

async function loadMockQuestionsFromSupabase(): Promise<Question[] | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    '';

  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch only lightweight metadata first using paginated ranges to avoid PostgREST's 1,000-row cap
    const { data: firstPage, count, error: firstError } = await supabase
      .from('questions')
      .select('id, chapter_id, difficulty', { count: 'exact' })
      .order('id', { ascending: true })
      .range(0, SUPABASE_PAGE_SIZE - 1);

    if (firstError || !firstPage || firstPage.length === 0) {
      return null;
    }

    const metaRows: MockQuestionMeta[] = [...(firstPage as MockQuestionMeta[])];

    if (typeof count === 'number' && count > metaRows.length) {
      const pagePromises = [];
      for (let start = SUPABASE_PAGE_SIZE; start < count; start += SUPABASE_PAGE_SIZE) {
        pagePromises.push(
          supabase
            .from('questions')
            .select('id, chapter_id, difficulty')
            .order('id', { ascending: true })
            .range(start, start + SUPABASE_PAGE_SIZE - 1)
        );
      }

      const pageResults = await Promise.all(pagePromises);
      for (const page of pageResults) {
        if (page.error || !page.data) {
          return null;
        }
        metaRows.push(...(page.data as MockQuestionMeta[]));
      }
    }

    const selectedMeta = buildMockPaper(metaRows, CHAPTERS);
    const selectedIds = selectedMeta.map((item) => item.id);

    // Fetch full payloads for only the 180 selected questions
    const { data: fullQuestions, error: fullError } = await supabase
      .from('questions')
      .select('*')
      .in('id', selectedIds);

    if (fullError || !fullQuestions || fullQuestions.length !== TOTAL_MOCK_QUESTIONS) {
      return null;
    }

    const questionById = new Map((fullQuestions as Question[]).map((q) => [q.id, q]));
    const orderedQuestions = selectedIds
      .map((id) => questionById.get(id))
      .filter((q): q is Question => q !== undefined);

    return orderedQuestions.length === TOTAL_MOCK_QUESTIONS ? orderedQuestions : null;
  } catch (err) {
    console.warn('Supabase mock questions selection failed, falling back to local JSON:', err);
    return null;
  }
}

export async function GET() {
  try {
    const supabaseMock = await loadMockQuestionsFromSupabase();
    if (supabaseMock) {
      return NextResponse.json(supabaseMock, {
        headers: { 'Cache-Control': 'no-store' },
      });
    }

    const allQuestions = getLocalFallbackQuestions();
    if (!allQuestions) {
      return NextResponse.json({ error: 'Questions database file not found' }, { status: 404 });
    }

    const mockQuestions = buildMockPaper(allQuestions, CHAPTERS);
    return NextResponse.json(mockQuestions, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
    const isInsufficient = errorMessage.startsWith('Insufficient questions') || errorMessage.startsWith('No questions found');
    return NextResponse.json(
      { error: errorMessage },
      { status: isInsufficient ? 422 : 500 }
    );
  }
}

