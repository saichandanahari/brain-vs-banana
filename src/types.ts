export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  bananaVisual: string;
}

export type QuizMode = 'classic' | 'daily';

export interface ScoreRecord {
  id?: number;
  player_name: string;
  score: number;
  mode?: QuizMode;
  challenge_date?: string | null;
  is_daily_champion?: boolean;
  created_at?: string;
}

export interface DailyChallengeData {
  date: string;
  editionNumber: number;
  themeTitle: string;
  questions: Question[];
  champion?: {
    player_name: string;
    score: number;
  } | null;
}

export interface QuizResultPayload {
  score: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  mode: QuizMode;
  challengeDate?: string;
  editionNumber?: number;
  themeTitle?: string;
  answersPattern: boolean[];
}

export type QuizView = 'home' | 'quiz' | 'result' | 'leaderboard';
