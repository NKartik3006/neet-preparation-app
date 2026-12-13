import { createClient } from '@supabase/supabase-js';
import { SUBJECTS, CHAPTERS, Subject, Chapter } from './chaptersData';
import { getAllQuestions, Question } from './questionsData';
import { buildMockPaper } from './mockPaper';

export type { Subject, Chapter, Question };

// Types
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  target_year: number;
  daily_goal: number;
  streak: number;
  last_active_date?: string;
  created_at: string;
}

export interface Attempt {
  id: string;
  user_id: string;
  chapter_id: number;
  score: number;
  correct: number;
  wrong: number;
  skipped: number;
  time_taken: number;
  created_at: string;
}

export interface MockTestResult {
  id: string;
  user_id: string;
  total_score: number;
  phy_score: number;
  che_score: number;
  bio_score: number;
  time_taken: number;
  created_at: string;
}

// 1. Supabase Client Setup
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

const isSupabaseEnabled = () => {
  return supabase !== null;
};

// 2. Local Storage Mock Database Fallback
const MOCK_USERS_KEY = 'neet_mock_users';
const MOCK_SESSION_KEY = 'neet_mock_session';
const MOCK_ATTEMPTS_KEY = 'neet_mock_attempts';
const MOCK_MOCKS_KEY = 'neet_mock_tests';
const MOCK_PROFILES_KEY = 'neet_mock_profiles';

const getLocalStorage = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setLocalStorage = <T>(key: string, value: T) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Local Storage error:', e);
  }
};

// Initialize Mock User Database
const initMockDB = () => {
  if (typeof window === 'undefined') return;
  // Make sure we have mock tables
  getLocalStorage(MOCK_USERS_KEY, []);
  getLocalStorage(MOCK_ATTEMPTS_KEY, []);
  getLocalStorage(MOCK_MOCKS_KEY, []);
  getLocalStorage(MOCK_PROFILES_KEY, {});
};

// 3. Database Operations Proxy
export const db = {
  // Auth Operations
  auth: {
    async getSessionUser(): Promise<UserProfile | null> {
      if (isSupabaseEnabled()) {
        try {
          const { data: { session } } = await supabase!.auth.getSession();
          if (session) {
            const { data: { user } } = await supabase!.auth.getUser();
            if (user) {
              // Get profile from users table
              const { data, error } = await supabase!
                .from('users')
                .select('*')
                .eq('id', user.id)
                .single();
              
              if (data && !error) {
                return data as UserProfile;
              }
              // Return auth credentials if profile fetch fails
              return {
                id: user.id,
                name: user.user_metadata?.name || 'Aspirant',
                email: user.email || '',
                target_year: user.user_metadata?.target_year || 2026,
                daily_goal: user.user_metadata?.daily_goal || 50,
                streak: 0,
                created_at: user.created_at
              };
            }
          }
        } catch (e) {
          console.warn('Supabase auth failed, falling back to mock auth:', e);
        }
      }

      initMockDB();
      const session = getLocalStorage<{ userId: string } | null>(MOCK_SESSION_KEY, null);
      if (!session) return null;

      const profiles = getLocalStorage<Record<string, UserProfile>>(MOCK_PROFILES_KEY, {});
      return profiles[session.userId] || null;
    },

    async signUp(email: string, name: string, targetYear: number, dailyGoal: number): Promise<UserProfile> {
      if (isSupabaseEnabled()) {
        try {
          // 1. Sign up user in Supabase auth
          const { data: authData, error: authError } = await supabase!.auth.signUp({
            email,
            password: 'temporary-placeholder-password', // Typically handles form input
            options: {
              data: { name, target_year: targetYear, daily_goal: dailyGoal }
            }
          });

          if (authError) throw authError;

          if (authData.user) {
            const newUser: UserProfile = {
              id: authData.user.id,
              name,
              email,
              target_year: targetYear,
              daily_goal: dailyGoal,
              streak: 1,
              last_active_date: new Date().toISOString().split('T')[0],
              created_at: new Date().toISOString()
            };

            // 2. Create entry in users table
            const { error: profileError } = await supabase!
              .from('users')
              .insert([newUser]);

            if (!profileError) return newUser;
            console.warn('Could not write profile to Supabase users table, using fallback:', profileError);
          }
        } catch (e) {
          console.warn('Supabase signUp error, executing mock signup:', e);
        }
      }

      initMockDB();
      const users = getLocalStorage<{ id: string; email: string }[]>(MOCK_USERS_KEY, []);
      
      // Check if user already exists
      const existing = users.find(u => u.email === email);
      const userId = existing ? existing.id : Math.random().toString(36).substring(2, 11);

      if (!existing) {
        users.push({ id: userId, email });
        setLocalStorage(MOCK_USERS_KEY, users);
      }

      const profiles = getLocalStorage<Record<string, UserProfile>>(MOCK_PROFILES_KEY, {});
      const profile: UserProfile = {
        id: userId,
        name,
        email,
        target_year: targetYear,
        daily_goal: dailyGoal,
        streak: 1,
        last_active_date: new Date().toISOString().split('T')[0],
        created_at: new Date().toISOString()
      };
      
      profiles[userId] = profile;
      setLocalStorage(MOCK_PROFILES_KEY, profiles);
      setLocalStorage(MOCK_SESSION_KEY, { userId });

      return profile;
    },

    async signIn(email: string): Promise<UserProfile> {
      if (isSupabaseEnabled()) {
        try {
          const { data: authData, error: authError } = await supabase!.auth.signInWithOtp({ email });
          if (authError) throw authError;
          // Note: In real setup, user completes email OTP. For MVP, we will auto-login/load profile if existing.
        } catch (e) {
          console.warn('Supabase OTP sign in error, executing mock signin:', e);
        }
      }

      // Mock Sign In
      initMockDB();
      const users = getLocalStorage<{ id: string; email: string }[]>(MOCK_USERS_KEY, []);
      let user = users.find(u => u.email === email);

      if (!user) {
        // Auto sign up if user does not exist for ease of testing
        return this.signUp(email, email.split('@')[0], 2026, 50);
      }

      const profiles = getLocalStorage<Record<string, UserProfile>>(MOCK_PROFILES_KEY, {});
      let profile = profiles[user.id];

      if (!profile) {
        profile = {
          id: user.id,
          name: email.split('@')[0],
          email,
          target_year: 2026,
          daily_goal: 50,
          streak: 1,
          last_active_date: new Date().toISOString().split('T')[0],
          created_at: new Date().toISOString()
        };
        profiles[user.id] = profile;
        setLocalStorage(MOCK_PROFILES_KEY, profiles);
      }

      // Update Streak
      const today = new Date().toISOString().split('T')[0];
      if (profile.last_active_date !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        if (profile.last_active_date === yesterday) {
          profile.streak += 1;
        } else {
          profile.streak = 1;
        }
        profile.last_active_date = today;
        profiles[user.id] = profile;
        setLocalStorage(MOCK_PROFILES_KEY, profiles);
      }

      setLocalStorage(MOCK_SESSION_KEY, { userId: user.id });
      return profile;
    },

    async signOut(): Promise<void> {
      if (isSupabaseEnabled()) {
        try {
          await supabase!.auth.signOut();
        } catch (e) {
          console.warn('Supabase signOut error:', e);
        }
      }
      setLocalStorage(MOCK_SESSION_KEY, null);
    },

    async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
      if (isSupabaseEnabled()) {
        try {
          const { data, error } = await supabase!
            .from('users')
            .update(updates)
            .eq('id', userId)
            .select()
            .single();

          if (data && !error) return data as UserProfile;
        } catch (e) {
          console.warn('Supabase updateProfile error:', e);
        }
      }

      const profiles = getLocalStorage<Record<string, UserProfile>>(MOCK_PROFILES_KEY, {});
      if (profiles[userId]) {
        profiles[userId] = { ...profiles[userId], ...updates };
        setLocalStorage(MOCK_PROFILES_KEY, profiles);
        return profiles[userId];
      }
      throw new Error('User profile not found');
    }
  },

  // Subjects Metadata
  async getSubjects(): Promise<Subject[]> {
    return SUBJECTS;
  },

  // Chapters Metadata
  async getChapters(): Promise<Chapter[]> {
    return CHAPTERS;
  },

  // Questions Engine (loads 5 per chapter)
  async getQuestions(chapterId: number): Promise<Question[]> {
    const chapter = CHAPTERS.find(c => c.id === chapterId);
    if (!chapter) return [];
    
    if (isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('questions')
          .select('*')
          .eq('chapter_id', chapterId);
        
        if (data && data.length > 0 && !error) {
          return data as Question[];
        }
      } catch (e) {
        console.warn('Supabase questions fetch failed, falling back to programmatic generator:', e);
      }
    }

    // Programmatic generator fallback
    if (typeof window !== 'undefined') {
      try {
        const res = await fetch(`/api/questions?chapterId=${chapterId}`);
        if (res.ok) {
          return await res.json();
        }
      } catch (e) {
        console.error('Failed to fetch from fallback API route:', e);
      }
    }

    const allQuestions = await getAllQuestions();
    return allQuestions.filter(q => q.chapter_id === chapterId);
  },

  async getAllQuestions(): Promise<Question[]> {
    if (isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('questions')
          .select('*');
        if (data && data.length > 0 && !error) {
          return data as Question[];
        }
      } catch (e) {
        console.warn('Supabase all questions fetch failed:', e);
      }
    }

    if (typeof window !== 'undefined') {
      try {
        const res = await fetch('/api/questions');
        if (res.ok) {
          return await res.json();
        }
      } catch (e) {
        console.error('Failed to fetch from fallback all questions API route:', e);
      }
    }

    return getAllQuestions();
  },

  async getMockQuestions(): Promise<Question[]> {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/mock-questions', { cache: 'no-store' });
      if (!res.ok) {
        let errMessage = 'Failed to compile mock test questions.';
        try {
          const payload = await res.json();
          if (payload?.error) errMessage = payload.error;
        } catch {
          // Ignore non-JSON error body
        }
        throw new Error(errMessage);
      }
      const questions = (await res.json()) as Question[];
      if (!Array.isArray(questions) || questions.length !== 180) {
        throw new Error('Unexpected mock test question count received from server.');
      }
      return questions;
    }

    const allQuestions = await getAllQuestions();
    return buildMockPaper(allQuestions, CHAPTERS);
  },

  // Attempts Logging
  async saveAttempt(attemptData: Omit<Attempt, 'id' | 'created_at'>): Promise<Attempt> {
    const newAttempt: Attempt = {
      ...attemptData,
      id: Math.random().toString(36).substring(2, 11),
      created_at: new Date().toISOString()
    };

    if (isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('attempts')
          .insert([newAttempt])
          .select()
          .single();

        if (data && !error) return data as Attempt;
      } catch (e) {
        console.warn('Supabase saveAttempt error, logging locally:', e);
      }
    }

    initMockDB();
    const attempts = getLocalStorage<Attempt[]>(MOCK_ATTEMPTS_KEY, []);
    attempts.push(newAttempt);
    setLocalStorage(MOCK_ATTEMPTS_KEY, attempts);

    // Update streak/solved count in profile
    try {
      const user = await this.auth.getSessionUser();
      if (user) {
        const today = new Date().toISOString().split('T')[0];
        const updates: Partial<UserProfile> = {
          last_active_date: today
        };
        await this.auth.updateProfile(user.id, updates);
      }
    } catch {}

    return newAttempt;
  },

  async getAttempts(userId: string): Promise<Attempt[]> {
    if (isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('attempts')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (data && !error) return data as Attempt[];
      } catch (e) {
        console.warn('Supabase getAttempts error, reading local data:', e);
      }
    }

    initMockDB();
    const attempts = getLocalStorage<Attempt[]>(MOCK_ATTEMPTS_KEY, []);
    return attempts.filter(a => a.user_id === userId);
  },

  // Mock Tests Logging
  async saveMockTest(mockData: Omit<MockTestResult, 'id' | 'created_at'>): Promise<MockTestResult> {
    const newMock: MockTestResult = {
      ...mockData,
      id: Math.random().toString(36).substring(2, 11),
      created_at: new Date().toISOString()
    };

    if (isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('mock_tests')
          .insert([newMock])
          .select()
          .single();

        if (data && !error) return data as MockTestResult;
      } catch (e) {
        console.warn('Supabase saveMockTest error, logging locally:', e);
      }
    }

    initMockDB();
    const mockTests = getLocalStorage<MockTestResult[]>(MOCK_MOCKS_KEY, []);
    mockTests.push(newMock);
    setLocalStorage(MOCK_MOCKS_KEY, mockTests);
    return newMock;
  },

  async getMockTests(userId: string): Promise<MockTestResult[]> {
    if (isSupabaseEnabled()) {
      try {
        const { data, error } = await supabase!
          .from('mock_tests')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (data && !error) return data as MockTestResult[];
      } catch (e) {
        console.warn('Supabase getMockTests error, reading local data:', e);
      }
    }

    initMockDB();
    const mockTests = getLocalStorage<MockTestResult[]>(MOCK_MOCKS_KEY, []);
    return mockTests.filter(m => m.user_id === userId);
  }
};
