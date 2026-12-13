-- Enable Row Level Security (RLS) on all tables

-- 1. Users Table (Linked to Supabase Auth)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  target_year INTEGER DEFAULT 2026,
  daily_goal INTEGER DEFAULT 50,
  streak INTEGER DEFAULT 0,
  last_active_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Subjects Table
CREATE TABLE IF NOT EXISTS public.subjects (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

-- 3. Chapters Table
CREATE TABLE IF NOT EXISTS public.chapters (
  id SERIAL PRIMARY KEY,
  subject_id INTEGER REFERENCES public.subjects(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  class TEXT NOT NULL CHECK (class IN ('Class 11', 'Class 12')),
  total_questions INTEGER DEFAULT 5 NOT NULL,
  UNIQUE(subject_id, name)
);

-- 4. MCQ Questions Table
CREATE TABLE IF NOT EXISTS public.questions (
  id SERIAL PRIMARY KEY,
  chapter_id INTEGER REFERENCES public.chapters(id) ON DELETE CASCADE NOT NULL,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option INTEGER NOT NULL CHECK (correct_option BETWEEN 0 AND 3), -- 0: A, 1: B, 2: C, 3: D
  explanation TEXT NOT NULL,
  difficulty TEXT DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')) NOT NULL,
  year_asked INTEGER
);

-- 5. Attempts Table (Chapter Quizzes)
CREATE TABLE IF NOT EXISTS public.attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  chapter_id INTEGER REFERENCES public.chapters(id) ON DELETE CASCADE NOT NULL,
  score NUMERIC NOT NULL, -- marks scored (e.g. correct * 4 - wrong) or percentage
  correct INTEGER NOT NULL,
  wrong INTEGER NOT NULL,
  skipped INTEGER NOT NULL,
  time_taken INTEGER NOT NULL, -- in seconds
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Mock Tests Table (Full Length)
CREATE TABLE IF NOT EXISTS public.mock_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  total_score INTEGER NOT NULL, -- out of 720
  phy_score INTEGER NOT NULL, -- out of 180
  che_score INTEGER NOT NULL, -- out of 180
  bio_score INTEGER NOT NULL, -- out of 360
  time_taken INTEGER NOT NULL, -- in seconds
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS Enablement
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_tests ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users: Read/Write own data
CREATE POLICY "Users can manage their own profile" 
  ON public.users FOR ALL USING (auth.uid() = id);

-- Subjects: Read-only for all users
CREATE POLICY "Anyone can read subjects" 
  ON public.subjects FOR SELECT USING (true);

-- Chapters: Read-only for all users
CREATE POLICY "Anyone can read chapters" 
  ON public.chapters FOR SELECT USING (true);

-- Questions: Read-only for all users
CREATE POLICY "Anyone can read questions" 
  ON public.questions FOR SELECT USING (true);

-- Attempts: Read/Write own data
CREATE POLICY "Users can manage their own attempts" 
  ON public.attempts FOR ALL USING (auth.uid() = user_id);

-- Mock Tests: Read/Write own data
CREATE POLICY "Users can manage their own mock tests" 
  ON public.mock_tests FOR ALL USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_chapters_subject_id ON public.chapters(subject_id);
CREATE INDEX IF NOT EXISTS idx_questions_chapter_id ON public.questions(chapter_id);
CREATE INDEX IF NOT EXISTS idx_attempts_user_id ON public.attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_attempts_chapter_id ON public.attempts(chapter_id);
CREATE INDEX IF NOT EXISTS idx_mock_tests_user_id ON public.mock_tests(user_id);
