import { useEffect, useState, useRef } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Trophy, Home, Check, AlertCircle, Loader2, Crown, Zap, Rocket } from 'lucide-react';
import confetti from 'canvas-confetti';
import { QuizMode, QuizResultPayload } from '../types.ts';
import { ShareScorePanel } from './ShareScorePanel.tsx';
import { sound } from '../utils/sound.ts';

interface ResultViewProps {
  key?: string;
  playerName: string;
  result: QuizResultPayload;
  onPlayAgain: (mode: QuizMode) => void;
  onViewLeaderboard: (tab: QuizMode) => void;
  onGoHome: () => void;
  onScoreSaved?: () => void;
}

export function ResultView({
  playerName,
  result,
  onPlayAgain,
  onViewLeaderboard,
  onGoHome,
  onScoreSaved
}: ResultViewProps) {
  const [savingStatus, setSavingStatus] = useState<'saving' | 'saved' | 'local'>('saving');
  const [isDailyChampion, setIsDailyChampion] = useState(false);
  const [dailyRank, setDailyRank] = useState<number | null>(null);
  const hasSubmittedRef = useRef(false);

  const { score, maxScore, mode, correctCount, totalQuestions, challengeDate, editionNumber, themeTitle, answersPattern } = result;
  const isDaily = mode === 'daily';

  let category = '';
  let emoji = '🍌';
  let message = '';
  let categoryColor = 'bg-amber-100 border-amber-300 text-amber-900';

  if (score === 100) {
    category = '👑 Banana Professor';
    emoji = '👑';
    message = isDaily
      ? 'Flawless 5/5 Daily sweep! Your brain completely crushed today’s curated banana riddles! 🧠⚡🍌'
      : 'Mind-blowing genius! You have proven superior intellectual dominance over all yellow fruits in the universe! 🧠⚡🍌';
    categoryColor = 'bg-yellow-100 border-yellow-400 text-yellow-900';
  } else if (score >= 80) {
    category = '🤣 Meme Master';
    emoji = '🤣';
    message = 'Incredible brain energy! The bananas bow down to your unmatched wit and rapid humor! 🍌✨';
    categoryColor = 'bg-amber-100 border-amber-300 text-amber-900';
  } else if (score >= 60) {
    category = '😎 Comedy Ninja';
    emoji = '😎';
    message = 'Pretty sharp! You survived the banana tricks with flying colors and solid jokes! 🍌🗡️';
    categoryColor = 'bg-blue-100 border-blue-300 text-blue-900';
  } else if (score >= 40) {
    category = '🐸 Frog Genius';
    emoji = '🐸';
    message = 'Not bad at all, though a few cheeky bananas slipped right past your guard! Ribbit! 🐸🍌';
    categoryColor = 'bg-emerald-100 border-emerald-300 text-emerald-900';
  } else {
    category = '🥔 Potato Mode';
    emoji = '🥔';
    message = 'Oh no! The bananas totally outsmarted you this round! Time to recharge your brain batteries! 🥔🔋';
    categoryColor = 'bg-orange-100 border-orange-300 text-orange-900';
  }

  useEffect(() => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    // Record best daily score locally for Home screen indicator
    if (isDaily && challengeDate) {
      const key = `brain_vs_banana_daily_${challengeDate}`;
      const existing = Number(localStorage.getItem(key) || '-1');
      if (score > existing) {
        localStorage.setItem(key, String(score));
      }
    }

    // Sound & Confetti
    if (score >= 60) {
      sound.playFanfare();
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // Safe fallback
      }
    } else {
      sound.playPop();
    }

    // Save to backend SQLite
    const saveScore = async () => {
      try {
        const res = await fetch('/api/scores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            player_name: playerName || 'Banana Challenger',
            score,
            mode,
            challenge_date: challengeDate
          })
        });

        if (res.ok) {
          const data = await res.json();
          setSavingStatus('saved');
          if (data.isDailyChampion) {
            setIsDailyChampion(true);
            try {
              confetti({
                particleCount: 110,
                spread: 95,
                colors: ['#fbbf24', '#a855f7', '#f59e0b', '#fef08a'],
                origin: { y: 0.5 }
              });
            } catch {
              // Safe fallback
            }
          }
          if (typeof data.rank === 'number') {
            setDailyRank(data.rank);
          }
          onScoreSaved?.();
        } else {
          setSavingStatus('local');
        }
      } catch (err) {
        console.error('Failed to save score:', err);
        setSavingStatus('local');
      }
    };

    saveScore();
  }, [playerName, score, mode, challengeDate, isDaily, onScoreSaved]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.175, 0.885, 0.32, 1.275] }}
      className={`w-full max-w-lg mx-auto bg-white rounded-3xl p-6 sm:p-8 border-4 shadow-2xl text-center relative overflow-hidden ${
        isDaily ? 'border-purple-500' : 'border-amber-400'
      }`}
      id="result-card"
    >
      {/* Mode Badge */}
      {isDaily && (
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-100 border-2 border-purple-300 text-purple-900 font-black text-xs uppercase tracking-wider mb-3">
          <Zap className="w-3.5 h-3.5 text-purple-700 fill-purple-600" />
          <span>
            Daily Challenge {editionNumber ? `#${editionNumber}` : ''} {themeTitle ? `• ${themeTitle}` : ''}
          </span>
        </div>
      )}

      <div className="text-6xl sm:text-7xl select-none mb-2 animate-bounce drop-shadow-md" id="result-banana-emoji">
        {isDailyChampion ? '👑' : emoji}
      </div>

      <h1 className="text-3xl sm:text-4xl font-black text-amber-900 mb-1" id="result-title">
        {isDaily ? 'Daily Challenge Done!' : 'Quiz Complete!'}
      </h1>

      <p className="text-base sm:text-lg font-bold text-amber-700 mb-3" id="player-congrats">
        Great job, {playerName || 'Player'}! ({correctCount}/{totalQuestions} correct)
      </p>

      {/* Special Daily Champion Unlocked Banner */}
      {isDailyChampion && (
        <motion.div
          initial={{ scale: 0.75, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16 }}
          className="mb-4 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 border-3 border-amber-500 text-amber-950 font-black text-sm sm:text-base shadow-md"
          id="daily-champion-unlocked"
        >
          <Crown className="w-5 h-5 text-amber-700 fill-amber-500" />
          <span>DAILY CHAMPION BADGE EARNED!</span>
          <Crown className="w-5 h-5 text-amber-700 fill-amber-500" />
        </motion.div>
      )}

      {/* Score Meter */}
      <motion.div
        initial={{ scale: 0.8, rotate: -5 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className={`w-32 h-32 sm:w-36 sm:h-36 mx-auto mb-4 rounded-full border-6 flex flex-col items-center justify-center shadow-lg ${
          isDaily
            ? 'bg-gradient-to-tr from-purple-200 via-amber-200 to-yellow-100 border-purple-500 shadow-purple-500/20'
            : 'bg-gradient-to-tr from-amber-300 to-yellow-200 border-amber-400 shadow-amber-500/20'
        }`}
        id="score-circle"
      >
        <span className="text-4xl font-black text-amber-950 leading-none" id="final-score-num">
          {score}
        </span>
        <span className="text-xs font-black text-amber-800 uppercase tracking-wider mt-1">
          / {maxScore}
        </span>
      </motion.div>

      {/* Spoiler-free Daily Pattern Row */}
      {isDaily && answersPattern.length > 0 && (
        <div className="mb-4 flex items-center justify-center gap-2" id="daily-pattern-grid">
          {answersPattern.map((ok, idx) => (
            <span
              key={idx}
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl border-2 shadow-xs ${
                ok
                  ? 'bg-emerald-50 border-emerald-400'
                  : 'bg-amber-50 border-amber-300'
              }`}
              title={`Question ${idx + 1}: ${ok ? 'Correct' : 'Missed'}`}
            >
              {ok ? '🧠' : '🍌'}
            </span>
          ))}
        </div>
      )}

      {/* Funny Category Badge */}
      <div className={`inline-block px-5 py-2 rounded-full border-3 font-black text-lg shadow-xs mb-2.5 ${categoryColor}`} id="category-badge">
        {category}
      </div>

      {/* Funny Message */}
      <p className="text-sm sm:text-base text-gray-700 font-semibold leading-relaxed mb-4 max-w-md mx-auto" id="result-message">
        {message}
      </p>

      {/* SQLite Save Indicator */}
      <div className="mb-5 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-gray-500" id="saving-indicator">
        {savingStatus === 'saving' && (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
            <span>Saving score to Leaderboard...</span>
          </>
        )}
        {savingStatus === 'saved' && (
          <span className="text-emerald-700 flex items-center gap-1.5 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>
              {isDaily
                ? `Saved to Today's Daily Leaderboard${dailyRank ? ` (#${dailyRank})` : ''}!`
                : 'Score saved to official Leaderboard!'}
            </span>
          </span>
        )}
        {savingStatus === 'local' && (
          <span className="text-amber-800 flex items-center gap-1.5 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>Score recorded locally</span>
          </span>
        )}
      </div>

      {/* Share via WhatsApp, Instagram, X, Telegram, More Apps */}
      <div className="mb-5">
        <ShareScorePanel
          payload={{
            playerName: playerName || 'Banana Challenger',
            score,
            maxScore,
            mode,
            category,
            emoji: isDailyChampion ? '👑' : emoji,
            isDailyChampion,
            editionNumber,
            challengeDate,
            themeTitle,
            answersPattern
          }}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col gap-3">
        {isDaily ? (
          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              id="play-classic-from-daily-btn"
              type="button"
              onClick={() => {
                sound.playPop();
                onPlayAgain('classic');
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-amber-950 font-black text-sm sm:text-base border-3 border-amber-600/40 shadow-[0_5px_0_#d97706] active:shadow-[0_2px_0_#d97706] active:translate-y-0.5 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Rocket className="w-4 h-4" />
              <span>Classic Quiz</span>
            </motion.button>

            <motion.button
              id="play-again-btn"
              type="button"
              onClick={() => {
                sound.playPop();
                onPlayAgain('daily');
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-b from-purple-500 to-violet-600 hover:from-purple-400 hover:to-violet-500 text-white font-black text-sm sm:text-base border-3 border-purple-700/40 shadow-[0_5px_0_#5b21b6] active:shadow-[0_2px_0_#5b21b6] active:translate-y-0.5 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Replay Daily</span>
            </motion.button>
          </div>
        ) : (
          <motion.button
            id="play-again-btn"
            type="button"
            onClick={() => {
              sound.playPop();
              onPlayAgain('classic');
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-amber-950 font-black text-lg border-3 border-amber-600/40 shadow-[0_6px_0_#d97706] hover:shadow-[0_8px_0_#d97706] active:shadow-[0_2px_0_#d97706] active:translate-y-1 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            <span>🔄 Play Again</span>
          </motion.button>
        )}

        <div className="grid grid-cols-2 gap-3">
          <motion.button
            id="result-leaderboard-btn"
            type="button"
            onClick={() => {
              sound.playPop();
              onViewLeaderboard(mode);
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="py-3 px-4 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-sm sm:text-base border-2 border-amber-300 flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-700" />
            <span>🏆 Leaderboard</span>
          </motion.button>

          <motion.button
            id="result-home-btn"
            type="button"
            onClick={() => {
              sound.playPop();
              onGoHome();
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="py-3 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm sm:text-base border-2 border-gray-300 flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Home className="w-4 h-4 text-gray-600" />
            <span>🏠 Home</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
