/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  DailyChallengeData,
  QuizMode,
  QuizResultPayload,
  QuizView as QuizViewType
} from './types.ts';
import { QUESTIONS_DATA } from './data/questions.ts';
import { getDailyChallengeForDate, getLocalDateString } from './data/dailyQuestions.ts';
import { HomeView } from './components/HomeView.tsx';
import { QuizView } from './components/QuizView.tsx';
import { ResultView } from './components/ResultView.tsx';
import { LeaderboardView } from './components/LeaderboardView.tsx';
import { SoundToggle } from './components/SoundToggle.tsx';
import { sound } from './utils/sound.ts';

export default function App() {
  const [currentView, setCurrentView] = useState<QuizViewType>('home');
  const [playerName, setPlayerName] = useState<string>('');
  const [quizMode, setQuizMode] = useState<QuizMode>('classic');
  const [quizRunId, setQuizRunId] = useState<number>(1);
  const [leaderboardTab, setLeaderboardTab] = useState<QuizMode>('daily');
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallengeData | null>(() => {
    const today = getLocalDateString();
    return {
      ...getDailyChallengeForDate(today),
      champion: null
    };
  });
  const [lastResult, setLastResult] = useState<QuizResultPayload>({
    score: 0,
    maxScore: 100,
    correctCount: 0,
    totalQuestions: 10,
    mode: 'classic',
    answersPattern: []
  });

  const fetchDailyChallenge = useCallback(async () => {
    const today = getLocalDateString();
    try {
      const res = await fetch(`/api/daily-challenge?date=${encodeURIComponent(today)}`);
      if (res.ok) {
        const data: DailyChallengeData = await res.json();
        setDailyChallenge(data);
        return;
      }
    } catch (err) {
      console.error('Failed to fetch daily challenge from API, using deterministic fallback:', err);
    }
    setDailyChallenge({
      ...getDailyChallengeForDate(today),
      champion: null
    });
  }, []);

  // Restore saved player name & load today's curated Daily Challenge on startup
  useEffect(() => {
    const saved = localStorage.getItem('brain_vs_banana_player');
    if (saved) {
      setPlayerName(saved);
    }
    fetchDailyChallenge();
  }, [fetchDailyChallenge]);

  const handleStartQuiz = (name: string, mode: QuizMode) => {
    const finalName = name.trim() || playerName.trim() || 'Banana Challenger';
    setPlayerName(finalName);
    localStorage.setItem('brain_vs_banana_player', finalName);
    setQuizMode(mode);
    setQuizRunId((prev) => prev + 1);
    setCurrentView('quiz');
  };

  const handleStartFromSubView = (mode: QuizMode) => {
    if (!playerName.trim()) {
      setCurrentView('home');
      return;
    }
    setQuizMode(mode);
    setQuizRunId((prev) => prev + 1);
    setCurrentView('quiz');
  };

  const handleFinishQuiz = (result: QuizResultPayload) => {
    setLastResult(result);
    setCurrentView('result');
  };

  const handleViewLeaderboard = (tab: QuizMode = 'daily') => {
    setLeaderboardTab(tab);
    setCurrentView('leaderboard');
  };

  const activeQuestions =
    quizMode === 'daily' && dailyChallenge?.questions?.length
      ? dailyChallenge.questions
      : QUESTIONS_DATA;

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-amber-50 to-amber-200 text-gray-800 flex flex-col justify-between items-center p-4 sm:p-6 font-sans relative selection:bg-amber-300 selection:text-amber-900">
      {/* Sound effects toggle */}
      <SoundToggle />

      {/* Floating banana & brain background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-15">
        <span className="absolute top-[10%] left-[8%] text-6xl animate-bounce" style={{ animationDuration: '4s' }}>🍌</span>
        <span className="absolute top-[25%] right-[12%] text-5xl animate-bounce" style={{ animationDuration: '3.2s' }}>🧠</span>
        <span className="absolute bottom-[20%] left-[15%] text-5xl animate-bounce" style={{ animationDuration: '5s' }}>🍌</span>
        <span className="absolute bottom-[15%] right-[10%] text-6xl animate-bounce" style={{ animationDuration: '4.5s' }}>⭐</span>
      </div>

      {/* Main Container */}
      <main className="w-full flex items-center justify-center flex-1 my-auto z-10 py-6">
        <AnimatePresence mode="wait">
          {currentView === 'home' && (
            <HomeView
              key="home"
              onStartQuiz={handleStartQuiz}
              onViewLeaderboard={handleViewLeaderboard}
              initialPlayerName={playerName}
              dailyChallenge={dailyChallenge}
            />
          )}

          {currentView === 'quiz' && (
            <QuizView
              key={`quiz-${quizMode}-${quizRunId}`}
              playerName={playerName}
              mode={quizMode}
              questions={activeQuestions}
              dailyChallenge={dailyChallenge}
              onFinishQuiz={handleFinishQuiz}
            />
          )}

          {currentView === 'result' && (
            <ResultView
              key={`result-${quizMode}-${quizRunId}`}
              playerName={playerName}
              result={lastResult}
              onPlayAgain={(mode) => {
                sound.playPop();
                handleStartFromSubView(mode);
              }}
              onViewLeaderboard={(tab) => {
                sound.playPop();
                handleViewLeaderboard(tab);
              }}
              onGoHome={() => {
                sound.playPop();
                fetchDailyChallenge();
                setCurrentView('home');
              }}
              onScoreSaved={fetchDailyChallenge}
            />
          )}

          {currentView === 'leaderboard' && (
            <LeaderboardView
              key={`leaderboard-${leaderboardTab}`}
              initialTab={leaderboardTab}
              dailyChallenge={dailyChallenge}
              playerName={playerName}
              onPlayQuiz={(mode) => {
                sound.playPop();
                handleStartFromSubView(mode);
              }}
              onGoHome={() => {
                sound.playPop();
                fetchDailyChallenge();
                setCurrentView('home');
              }}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Footer info & static version link */}
      <footer className="w-full max-w-lg mx-auto text-center z-10 text-xs font-bold text-amber-900/70 pb-2">
        <div className="flex items-center justify-center gap-3 mb-1">
          <button
            onClick={() => {
              sound.playPop();
              fetchDailyChallenge();
              setCurrentView('home');
            }}
            className="hover:underline text-amber-800 cursor-pointer"
          >
            Home
          </button>
          <span>•</span>
          <button
            onClick={() => {
              sound.playPop();
              handleViewLeaderboard('daily');
            }}
            className="hover:underline text-amber-800 cursor-pointer"
          >
            Daily Challenge
          </button>
          <span>•</span>
          <button
            onClick={() => {
              sound.playPop();
              handleViewLeaderboard('classic');
            }}
            className="hover:underline text-amber-800 cursor-pointer"
          >
            Leaderboard
          </button>
          <span>•</span>
          <a
            href="/frontend/index.html"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline text-amber-800"
          >
            HTML Version 📄
          </a>
        </div>
        <div>Brain vs Banana 🍌 • Powered by SQLite & Cloud Ready APIs</div>
      </footer>
    </div>
  );
}
