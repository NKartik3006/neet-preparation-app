import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Question } from '@/lib/questionsData';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const chapterIdParam = searchParams.get('chapterId');

    const jsonPath = path.join(process.cwd(), 'src', 'lib', 'questionsData.json');
    if (!fs.existsSync(jsonPath)) {
      return NextResponse.json({ error: 'Questions database file not found' }, { status: 404 });
    }

    const fileContent = fs.readFileSync(jsonPath, 'utf8');
    let questions: Question[] = JSON.parse(fileContent);

    if (chapterIdParam) {
      const chapterId = parseInt(chapterIdParam, 10);
      if (!isNaN(chapterId)) {
        questions = questions.filter((q: Question) => q.chapter_id === chapterId);
      }
    }

    return NextResponse.json(questions);
  } catch (error: unknown) {
    console.error('API route questions error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
