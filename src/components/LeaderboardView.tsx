import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Rocket, Home, RefreshCw, Loader2, Crown, Zap, Share2 } from 'lucide-react';
import { DailyChallengeData, QuizMode, ScoreRecord } from '../types.ts';
import { getLocalDateString } from '../data/dailyQuestions.ts';
import { ShareScorePanel } from './ShareScorePanel.tsx';
import { sound } from '../utils/sound.ts';

interface LeaderboardViewProps {
  key?: string;
  initialTab?: QuizMode;
  dailyChallenge: DailyChallengeData | null;
  playerName: string;
  onPlayQuiz: (mode: QuizMode) => void;
  onGoHome: () => void;
}

export function LeaderboardView({
  initialTab = 'daily',
  dailyChallenge,
  playerName,
  onPlayQuiz,
  onGoHome
}: LeaderboardViewProps) {
  const [activeTab, setActiveTab] = useState<QuizMode>(initialTab);
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);

  const activeDate = dailyChallenge?.date || getLocalDateString();

  const fetchScores = useCallback(async (tab: QuizMode) => {
    try {
      setRefreshing(true);
      const url =
        tab === 'daily'
          ? `/api/scores?mode=daily&date=${encodeURIComponent(activeDate)}`
          : `/api/scores?mode=classic&date=${encodeURIComponent(activeDate)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setScores(data);
      }
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeDate]);

  useEffect(() => {
    setLoading(true);
    fetchScores(activeTab);
  }, [activeTab, fetchScores]);

  const topDailyChampion =
    activeTab === 'daily' ? scores.find((s) => s.is_daily_champion) || null : null;

  const userBestOnBoard =
    scores.find((s) => playerName && s.player_name.toLowerCase() === playerName.trim().toLowerCase()) ||
    scores[0];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, ease: [0.175, 0.885, 0.32, 1.275] }}
      className={`w-full max-w-lg mx-auto bg-white rounded-3xl p-6 sm:p-8 border-4 shadow-2xl text-center relative overflow-hidden ${
        activeTab === 'daily' ? 'border-purple-500' : 'border-amber-400'
      }`}
      id="leaderboard-card"
    >
      <div className="text-5xl sm:text-6xl select-none mb-2 animate-bounce drop-shadow-md" id="leaderboard-icon">
        {activeTab === 'daily' ? '👑' : '🏆'}
      </div>

      <h1 className="text-3xl font-black text-amber-900 mb-1" id="leaderboard-title">
        Brain vs Banana
      </h1>
      <div className="text-base sm:text-lg font-black text-amber-600 mb-4" id="leaderboard-subtitle">
        {activeTab === 'daily'
          ? `⚡ Daily Challenge ${dailyChallenge ? `#${dailyChallenge.editionNumber}` : ''} Standings`
          : '🏆 Classic All-Time Hall of Fame'}
      </div>

      {/* Mode Switcher Tabs */}
      <div
        className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-amber-100/80 border-2 border-amber-200 mb-4"
        id="leaderboard-tabs"
      >
        <button
          id="tab-daily-leaderboard"
          type="button"
          onClick={() => {
            sound.playPop();
            setActiveTab('daily');
          }}
          className={`py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'daily'
              ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-md'
              : 'text-amber-900 hover:bg-amber-200/60'
          }`}
        >
          <Zap className={`w-4 h-4 ${activeTab === 'daily' ? 'text-amber-300 fill-amber-300' : 'text-purple-600'}`} />
          <span>Daily Challenge</span>
        </button>

        <button
          id="tab-classic-leaderboard"
          type="button"
          onClick={() => {
            sound.playPop();
            setActiveTab('classic');
          }}
          className={`py-2.5 px-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'classic'
              ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-amber-950 shadow-md'
              : 'text-amber-900 hover:bg-amber-200/60'
          }`}
        >
          <Trophy className={`w-4 h-4 ${activeTab === 'classic' ? 'text-amber-950' : 'text-amber-700'}`} />
          <span>Classic All-Time</span>
        </button>
      </div>

      {/* Today's Daily Champion Spotlight */}
      {activeTab === 'daily' && topDailyChampion && !loading && (
        <div
          className="mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-amber-100 via-yellow-100 to-amber-100 border-2 border-amber-400 flex items-center justify-between gap-3 text-left shadow-xs"
          id="daily-champion-spotlight"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center shrink-0 shadow-xs">
              <Crown className="w-6 h-6 fill-amber-100" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-800">
                Today&apos;s Daily Champion ({activeDate})
              </div>
              <div className="text-base font-black text-amber-950 truncate">
                {topDailyChampion.player_name}
              </div>
            </div>
          </div>
          <div className="px-3 py-1 rounded-xl bg-amber-400/90 text-amber-950 font-black text-sm shrink-0">
            {topDailyChampion.score} pts
          </div>
        </div>
      )}

      {/* Action bar: Refresh + Share */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-bold text-gray-500">
          {activeTab === 'daily'
            ? `Theme: ${dailyChallenge?.themeTitle || 'Daily Edition'}`
            : 'Top 10 Highest Classic Scores'}
        </span>

        <div className="flex items-center gap-2">
          <button
            id="leaderboard-share-toggle-btn"
            type="button"
            onClick={() => {
              sound.playPop();
              setShowSharePanel((prev) => !prev);
            }}
            className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-full border border-purple-200 transition-all cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>

          <button
            onClick={() => {
              sound.playPop();
              fetchScores(activeTab);
            }}
            disabled={refreshing}
            className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-full border border-amber-200 transition-all cursor-pointer"
            title="Refresh leaderboard"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Collapsible Share Drawer for Leaderboard */}
      <AnimatePresence>
        {showSharePanel && userBestOnBoard && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-4"
          >
            <ShareScorePanel
              compact
              payload={{
                playerName: userBestOnBoard.player_name,
                score: userBestOnBoard.score,
                maxScore: 100,
                mode: activeTab,
                category: userBestOnBoard.is_daily_champion
                  ? '👑 Daily Champion'
                  : '🏆 Top Banana Thinker',
                emoji: userBestOnBoard.is_daily_champion ? '👑' : '🏆',
                isDailyChampion: Boolean(userBestOnBoard.is_daily_champion),
                editionNumber: dailyChallenge?.editionNumber,
                challengeDate: activeDate,
                themeTitle: dailyChallenge?.themeTitle
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading state */}
      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-amber-800" id="loading-leaderboard">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          <span className="font-bold text-sm">Loading top scores from database...</span>
        </div>
      ) : scores.length === 0 ? (
        <div className="py-12 text-center text-amber-800 font-bold bg-amber-50 rounded-2xl border-2 border-dashed border-amber-200 mb-6" id="empty-state">
          <span className="text-4xl block mb-2">😂</span>
          <p className="text-base font-extrabold text-amber-900">No scores yet. Be the first!</p>
          <p className="text-xs text-amber-700 mt-1">Play now and claim the Daily Champion crown.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border-2 border-amber-200 mb-5 shadow-xs" id="leaderboard-table-container">
          <table className="w-full text-left border-collapse" id="leaderboard-table">
            <thead>
              <tr className="bg-amber-100/70 border-b border-amber-200 text-amber-900 font-black text-xs uppercase tracking-wider">
                <th className="py-3 px-3">Rank</th>
                <th className="py-3 px-3">Player</th>
                <th className="py-3 px-3 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100 bg-amber-50/20" id="leaderboard-body">
              {scores.map((item, idx) => {
                let rankLabel = `${idx + 1}.`;
                let rowBg = 'hover:bg-amber-100/40 transition-colors';

                if (idx === 0) {
                  rankLabel = '🥇 1.';
                  rowBg = 'bg-yellow-100/80 font-black text-yellow-950 border-y border-yellow-300';
                } else if (idx === 1) {
                  rankLabel = '🥈 2.';
                  rowBg = 'bg-slate-100/80 font-black text-slate-900';
                } else if (idx === 2) {
                  rankLabel = '🥉 3.';
                  rowBg = 'bg-orange-100/70 font-black text-orange-950';
                }

                return (
                  <tr key={item.id || idx} className={`${rowBg} text-sm font-bold text-gray-800`}>
                    <td className="py-3 px-3 whitespace-nowrap align-middle">{rankLabel}</td>
                    <td className="py-3 px-3 align-middle">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-extrabold truncate max-w-[140px] sm:max-w-[175px]">
                          {item.player_name}
                        </span>
                        {item.is_daily_champion && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 border border-amber-500 text-amber-950 text-[10px] font-black uppercase tracking-wide shadow-2xs whitespace-nowrap"
                            title="Daily Challenge Champion"
                            data-badge="daily-champion"
                          >
                            <Crown className="w-3 h-3 text-amber-700 fill-amber-500" />
                            <span>Daily Champion</span>
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-black text-amber-700 whitespace-nowrap align-middle">
                      {item.score} <span className="text-xs font-semibold text-amber-900/60">pts</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <motion.button
            id="leaderboard-play-daily-btn"
            type="button"
            onClick={() => {
              sound.playPop();
              onPlayQuiz('daily');
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="py-3.5 px-4 rounded-2xl bg-gradient-to-b from-purple-500 to-violet-600 hover:from-purple-400 hover:to-violet-500 text-white font-black text-sm sm:text-base border-3 border-purple-700/40 shadow-[0_5px_0_#5b21b6] active:shadow-[0_2px_0_#5b21b6] active:translate-y-0.5 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-amber-300 text-amber-300" />
            <span>Daily Challenge</span>
          </motion.button>

          <motion.button
            id="leaderboard-play-btn"
            type="button"
            onClick={() => {
              sound.playPop();
              onPlayQuiz('classic');
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="py-3.5 px-4 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-amber-950 font-black text-sm sm:text-base border-3 border-amber-600/40 shadow-[0_5px_0_#d97706] active:shadow-[0_2px_0_#d97706] active:translate-y-0.5 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Rocket className="w-4 h-4" />
            <span>Classic Quiz</span>
          </motion.button>
        </div>

        <motion.button
          id="leaderboard-home-btn"
          type="button"
          onClick={() => {
            sound.playPop();
            onGoHome();
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="w-full py-3 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-base border-2 border-gray-300 flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
        >
          <Home className="w-4 h-4 text-gray-600" />
          <span>🏠 Home</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
