import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle2, XCircle, User, Sparkles, Zap } from 'lucide-react';
import { DailyChallengeData, Question, QuizMode, QuizResultPayload } from '../types.ts';
import { sound } from '../utils/sound.ts';

interface QuizViewProps {
  key?: string;
  playerName: string;
  mode: QuizMode;
  questions: Question[];
  dailyChallenge?: DailyChallengeData | null;
  onFinishQuiz: (result: QuizResultPayload) => void;
}

export function QuizView({
  playerName,
  mode,
  questions,
  dailyChallenge,
  onFinishQuiz
}: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answersPattern, setAnswersPattern] = useState<boolean[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  const isDaily = mode === 'daily';
  const pointsPerQuestion = isDaily ? 20 : 10;
  const maxScore = questions.length * pointsPerQuestion;
  const currentQ = questions[currentIndex];
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;
  const optionLetters = ['A', 'B', 'C', 'D'];

  const handleSelectOption = (idx: number) => {
    if (answered || !currentQ) return;

    setSelectedAnswer(idx);
    setAnswered(true);

    const isCorrect = idx === currentQ.correctAnswer;
    setAnswersPattern((prev) => [...prev, isCorrect]);

    if (isCorrect) {
      sound.playCorrect();
      setScore((prev) => prev + pointsPerQuestion);
      setCorrectCount((prev) => prev + 1);
    } else {
      sound.playWrong();
    }
  };

  const handleNext = () => {
    sound.playPop();
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setAnswered(false);
    } else {
      onFinishQuiz({
        score,
        maxScore,
        correctCount,
        totalQuestions: questions.length,
        mode,
        challengeDate: isDaily ? dailyChallenge?.date : undefined,
        editionNumber: isDaily ? dailyChallenge?.editionNumber : undefined,
        themeTitle: isDaily ? dailyChallenge?.themeTitle : undefined,
        answersPattern
      });
    }
  };

  if (!currentQ) return null;

  return (
    <motion.div
      key={`${mode}-${currentIndex}`}
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -15 }}
      transition={{ duration: 0.3 }}
      className={`w-full max-w-xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border-4 shadow-2xl relative overflow-hidden ${
        isDaily ? 'border-purple-500' : 'border-amber-400'
      }`}
      id="quiz-container"
    >
      {/* Daily Challenge Banner */}
      {isDaily && (
        <div
          className="mb-4 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white flex items-center justify-between gap-2 text-xs sm:text-sm font-black shadow-sm"
          id="daily-mode-banner"
        >
          <span className="inline-flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
            <span>
              Daily Challenge {dailyChallenge ? `#${dailyChallenge.editionNumber}` : ''}
            </span>
          </span>
          <span className="text-amber-200 font-extrabold truncate">
            {dailyChallenge?.themeTitle || '5 Curated Questions'}
          </span>
        </div>
      )}

      {/* Header bar with Player Name & Score */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-100/90 text-amber-900 border-2 border-amber-300 font-extrabold text-sm shadow-xs"
          id="player-badge"
        >
          <User className="w-4 h-4 text-amber-700" />
          <span className="truncate max-w-[140px] sm:max-w-[200px]" id="display-player-name">
            {playerName || 'Player'}
          </span>
        </div>

        <motion.div
          key={score}
          initial={{ scale: 1.15 }}
          animate={{ scale: 1 }}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full border-2 font-black text-sm sm:text-base shadow-xs ${
            isDaily
              ? 'bg-purple-100 text-purple-950 border-purple-400'
              : 'bg-amber-300 text-amber-950 border-amber-500'
          }`}
          id="score-badge"
        >
          <span>{isDaily ? '⚡ Score:' : '🍌 Score:'}</span>
          <span id="display-score" className={isDaily ? 'text-purple-900 font-black' : 'text-amber-900 font-black'}>
            {score}
          </span>
        </motion.div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-3.5 bg-gray-100 rounded-full border-2 border-gray-200 overflow-hidden mb-6" id="progress-container">
        <motion.div
          className={`h-full rounded-full ${
            isDaily
              ? 'bg-gradient-to-r from-violet-500 via-purple-500 to-amber-400'
              : 'bg-gradient-to-r from-amber-400 to-amber-500'
          }`}
          id="progress-bar"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </div>

      {/* Question Card */}
      <div className="text-left" id="question-card">
        <div className="flex items-center justify-between mb-2">
          <span
            className={`text-xs sm:text-sm font-black uppercase tracking-wider ${
              isDaily ? 'text-purple-700' : 'text-amber-600'
            }`}
            id="q-indicator"
          >
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="text-xs font-bold text-gray-400">
            {questions.length - currentIndex} remaining • +{pointsPerQuestion} pts
          </span>
        </div>

        {/* Visual Badge */}
        <div className="text-center py-2 select-none" id="visual-badge">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            className="text-5xl inline-block"
          >
            {currentQ.bananaVisual || '🍌'}
          </motion.div>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-snug mb-5" id="question-text">
          {currentQ.question}
        </h2>

        {/* Options Grid */}
        <div className="space-y-3 mb-5" id="options-grid">
          {currentQ.options.map((option, optIdx) => {
            const isSelected = selectedAnswer === optIdx;
            const isCorrect = optIdx === currentQ.correctAnswer;

            let btnStyle = isDaily
              ? 'bg-white border-3 border-gray-200 text-gray-800 hover:border-purple-400 hover:bg-purple-50/50 shadow-[0_3px_0_#e5e7eb] hover:shadow-[0_4px_0_#d8b4fe]'
              : 'bg-white border-3 border-gray-200 text-gray-800 hover:border-amber-400 hover:bg-amber-50/50 shadow-[0_3px_0_#e5e7eb] hover:shadow-[0_4px_0_#fde68a]';

            if (answered) {
              if (isCorrect) {
                btnStyle = 'bg-emerald-50 border-3 border-emerald-500 text-emerald-950 font-black shadow-[0_4px_0_#10b981]';
              } else if (isSelected && !isCorrect) {
                btnStyle = 'bg-rose-50 border-3 border-rose-500 text-rose-950 font-black shadow-[0_4px_0_#ef4444]';
              } else {
                btnStyle = 'bg-gray-50 border-2 border-gray-200 text-gray-400 opacity-60';
              }
            }

            return (
              <motion.button
                key={optIdx}
                id={`option-${optIdx}`}
                type="button"
                onClick={() => handleSelectOption(optIdx)}
                disabled={answered}
                whileHover={!answered ? { scale: 1.015 } : {}}
                whileTap={!answered ? { scale: 0.98 } : {}}
                className={`w-full p-4 rounded-2xl flex items-center justify-between text-left font-bold text-base sm:text-lg transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <div className="flex items-center gap-3 pr-2">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black shrink-0 ${
                      answered && isCorrect
                        ? 'bg-emerald-500 text-white'
                        : answered && isSelected && !isCorrect
                        ? 'bg-rose-500 text-white'
                        : isDaily
                        ? 'bg-purple-100 text-purple-900 border border-purple-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}
                  >
                    {optionLetters[optIdx]}
                  </span>
                  <span>{option}</span>
                </div>

                <div className="shrink-0 pl-2">
                  {answered && isCorrect && (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 animate-bounce" />
                  )}
                  {answered && isSelected && !isCorrect && (
                    <XCircle className="w-6 h-6 text-rose-600" />
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Immediate Feedback Box */}
        <AnimatePresence>
          {answered && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4 }}
              className={`p-4 rounded-2xl mb-5 border-2 text-sm sm:text-base leading-relaxed ${
                selectedAnswer === currentQ.correctAnswer
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
              id="feedback-box"
            >
              <div className="font-black text-base flex items-center gap-1.5 mb-1">
                {selectedAnswer === currentQ.correctAnswer ? (
                  <>
                    <span>🎉</span>
                    <span>Correct! +{pointsPerQuestion} Points!</span>
                  </>
                ) : (
                  <>
                    <span>🍌</span>
                    <span>Oops! Not quite!</span>
                  </>
                )}
              </div>
              <p className="font-semibold text-gray-700">{currentQ.explanation}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Next Question Button */}
        {answered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            id="next-btn-container"
          >
            <button
              id="next-btn"
              type="button"
              onClick={handleNext}
              className={`w-full py-4 px-6 rounded-2xl font-black text-lg border-3 flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isDaily
                  ? 'bg-gradient-to-b from-purple-500 to-violet-600 hover:from-purple-400 hover:to-violet-500 text-white border-purple-700/40 shadow-[0_6px_0_#5b21b6] active:shadow-[0_2px_0_#5b21b6] active:translate-y-1'
                  : 'bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-amber-950 border-amber-600/40 shadow-[0_6px_0_#d97706] hover:shadow-[0_8px_0_#d97706] active:shadow-[0_2px_0_#d97706] active:translate-y-1'
              }`}
            >
              <span>
                {currentIndex >= questions.length - 1
                  ? 'See Final Results 🏆'
                  : 'Next Question ➡️'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </div>

      <div className="mt-5 text-center text-xs font-bold text-amber-800/60 flex items-center justify-center gap-1">
        <Sparkles className="w-3.5 h-3.5" />
        <span>
          {isDaily
            ? 'Daily Challenge • Beat today’s high score to claim the Daily Champion badge!'
            : 'No double answering allowed • Pick wisely!'}
        </span>
      </div>
    </motion.div>
  );
}
