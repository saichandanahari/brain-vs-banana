import { useState, useEffect, FormEvent } from 'react';
import { motion } from 'motion/react';
import { Rocket, Trophy, Sparkles, Zap, Crown, Clock, CheckCircle2 } from 'lucide-react';
import { DailyChallengeData, QuizMode } from '../types.ts';
import { sound } from '../utils/sound.ts';

interface HomeViewProps {
  key?: string;
  onStartQuiz: (name: string, mode: QuizMode) => void;
  onViewLeaderboard: (tab?: QuizMode) => void;
  initialPlayerName: string;
  dailyChallenge: DailyChallengeData | null;
}

function getCountdownToMidnight(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  const diffMs = Math.max(0, tomorrow.getTime() - now.getTime());
  const hours = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  return `${hours}h ${mins}m`;
}

export function HomeView({
  onStartQuiz,
  onViewLeaderboard,
  initialPlayerName,
  dailyChallenge
}: HomeViewProps) {
  const [playerName, setPlayerName] = useState(initialPlayerName);
  const [error, setError] = useState(false);
  const [countdown, setCountdown] = useState(getCountdownToMidnight());
  const [todayBest, setTodayBest] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('brain_vs_banana_player');
    if (saved && !playerName) {
      setPlayerName(saved);
    }
  }, [playerName]);

  useEffect(() => {
    if (dailyChallenge?.date) {
      const savedDaily = localStorage.getItem(`brain_vs_banana_daily_${dailyChallenge.date}`);
      if (savedDaily !== null && !Number.isNaN(Number(savedDaily))) {
        setTodayBest(Number(savedDaily));
      } else {
        setTodayBest(null);
      }
    }
  }, [dailyChallenge?.date]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getCountdownToMidnight());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const launchMode = (mode: QuizMode) => {
    const trimmed = playerName.trim();
    if (!trimmed) {
      setError(true);
      sound.playWrong();
      return;
    }
    setError(false);
    sound.playPop();
    localStorage.setItem('brain_vs_banana_player', trimmed);
    onStartQuiz(trimmed, mode);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    launchMode('classic');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, ease: [0.175, 0.885, 0.32, 1.275] }}
      className="w-full max-w-lg mx-auto bg-white rounded-3xl p-7 sm:p-9 border-4 border-amber-400 shadow-2xl text-center relative overflow-hidden"
      id="home-card"
    >
      {/* Decorative background cartoon badges */}
      <div className="absolute -top-6 -right-6 text-7xl opacity-20 pointer-events-none select-none rotate-12">
        🍌
      </div>
      <div className="absolute -bottom-6 -left-6 text-7xl opacity-20 pointer-events-none select-none -rotate-12">
        🧠
      </div>

      {/* Hero Banana */}
      <motion.div
        animate={{
          y: [0, -12, 0],
          rotate: [0, -6, 6, 0]
        }}
        transition={{
          repeat: Infinity,
          duration: 2.4,
          ease: 'easeInOut'
        }}
        className="text-7xl sm:text-8xl select-none inline-block mb-2 drop-shadow-md cursor-pointer"
        onClick={() => sound.playPop()}
        id="hero-banana"
      >
        🍌
      </motion.div>

      <h1 className="text-3xl sm:text-4xl font-black text-amber-900 tracking-tight mb-1.5 drop-shadow-sm" id="home-title">
        Brain vs Banana
      </h1>

      <div className="text-lg sm:text-xl font-extrabold text-amber-600 mb-2 flex items-center justify-center gap-2" id="home-tagline">
        <span>😂</span>
        <span>Are You Smarter Than a Banana?</span>
      </div>

      <p className="text-sm sm:text-base text-gray-600 font-medium leading-relaxed mb-6 max-w-md mx-auto" id="home-description">
        Take on today&apos;s curated 5-question Daily Challenge or test your brain in the 10-question Classic Quiz!
      </p>

      <form onSubmit={handleSubmit} className="space-y-4 text-left" id="start-form">
        <div>
          <label htmlFor="player-name-input" className="block text-sm font-black text-amber-900 mb-2">
            Enter your name:
          </label>
          <div className="relative">
            <input
              id="player-name-input"
              type="text"
              value={playerName}
              onChange={(e) => {
                setPlayerName(e.target.value);
                if (error) setError(false);
              }}
              placeholder="e.g. Captain Smarty Pants"
              maxLength={25}
              className={`w-full px-5 py-3.5 text-lg font-bold text-gray-800 bg-amber-50/70 border-3 rounded-2xl outline-none transition-all placeholder:text-amber-700/40 ${
                error
                  ? 'border-red-400 focus:border-red-500 ring-4 ring-red-200'
                  : 'border-amber-200 focus:border-amber-500 focus:bg-white ring-4 ring-amber-500/20'
              }`}
              autoFocus
            />
            {playerName && (
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-lg select-none">
                ✨
              </span>
            )}
          </div>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-500 font-bold text-sm mt-2 flex items-center gap-1"
              id="name-error-message"
            >
              ⚠️ Please enter your name to start the challenge!
            </motion.p>
          )}
        </div>

        {/* Daily Challenge Highlight Card */}
        <div
          className="rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-4 text-white border-3 border-amber-300 shadow-lg relative overflow-hidden"
          id="daily-challenge-card"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-300 text-amber-950 font-black text-xs uppercase tracking-wide shadow-xs">
              <Zap className="w-3.5 h-3.5 fill-amber-950" />
              <span>Daily Challenge {dailyChallenge ? `#${dailyChallenge.editionNumber}` : ''}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-100">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>New set in {countdown}</span>
            </span>
          </div>

          <div className="mb-3">
            <div className="text-base sm:text-lg font-black text-white leading-tight flex items-center gap-1.5">
              <span>5 Fresh Curated Questions</span>
              {todayBest !== null && (
                <span className="inline-flex items-center gap-1 text-xs bg-emerald-400/25 text-emerald-100 border border-emerald-300/50 px-2 py-0.5 rounded-full font-extrabold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{todayBest}/100</span>
                </span>
              )}
            </div>
            <div className="text-xs font-semibold text-purple-100/90 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Theme: {dailyChallenge?.themeTitle || 'Daily Brain Boost'}</span>
              {dailyChallenge?.champion && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-amber-200 font-extrabold">
                    <Crown className="w-3.5 h-3.5 text-amber-300" />
                    <span>
                      Leader: {dailyChallenge.champion.player_name} ({dailyChallenge.champion.score})
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>

          <motion.button
            id="start-daily-btn"
            type="button"
            onClick={() => launchMode('daily')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-amber-950 font-black text-base sm:text-lg border-2 border-amber-100 shadow-[0_5px_0_#b45309] active:shadow-[0_2px_0_#b45309] active:translate-y-0.5 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Zap className="w-5 h-5 fill-amber-950" />
            <span>{todayBest !== null ? 'Replay Daily Challenge ⚡' : 'Play Daily Challenge ⚡'}</span>
          </motion.button>
        </div>

        {/* Classic Quiz & Leaderboard Buttons */}
        <div className="flex flex-col gap-3">
          <motion.button
            id="start-quiz-btn"
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-amber-950 font-black text-lg border-3 border-amber-600/40 shadow-[0_6px_0_#d97706] hover:shadow-[0_8px_0_#d97706] active:shadow-[0_2px_0_#d97706] active:translate-y-1 flex items-center justify-center gap-2.5 transition-all cursor-pointer"
          >
            <Rocket className="w-5 h-5 text-amber-950" />
            <span>Classic Quiz (10 Qs) 🚀</span>
          </motion.button>

          <motion.button
            id="home-leaderboard-btn"
            type="button"
            onClick={() => {
              sound.playPop();
              onViewLeaderboard('daily');
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full py-3 px-6 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-base border-2 border-gray-300 flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <Trophy className="w-5 h-5 text-amber-600" />
            <span>🏆 Leaderboard & Daily Champions</span>
          </motion.button>
        </div>
      </form>

      <div className="mt-6 pt-4 border-t border-amber-100 text-xs font-bold text-amber-800/80 flex items-center justify-center gap-1.5" id="home-footer">
        <Sparkles className="w-4 h-4 text-amber-500" />
        <span>Official Banana Intelligence Assessment System</span>
      </div>
    </motion.div>
  );
}
