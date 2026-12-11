import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { dataService } from '../../services/dataService';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Volume2, Trophy, CheckCircle2 } from 'lucide-react';

export default function GamePatternPath() {
  const { setActiveTab, speak } = useApp();
  const [level, setLevel] = useState(1);
  const [expectedNumber, setExpectedNumber] = useState(1);
  const [bubbles, setBubbles] = useState([]);
  const [completedNumbers, setCompletedNumbers] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  const maxNumber = level === 1 ? 4 : 6;

  const initBubbles = (lvl = level) => {
    sound.playCardFlip();
    const count = lvl === 1 ? 4 : 6;
    const nums = Array.from({ length: count }, (_, i) => i + 1);
    const shuffled = [...nums].sort(() => Math.random() - 0.5);

    setBubbles(shuffled);
    setExpectedNumber(1);
    setCompletedNumbers([]);
    setIsCompleted(false);
    setStartTime(Date.now());

    speak(`Touch the numbers in order, starting with 1.`);
  };

  useEffect(() => {
    initBubbles();
  }, [level]);

  const handleBubbleClick = (num) => {
    if (completedNumbers.includes(num)) return;

    if (num === expectedNumber) {
      sound.playSuccess();
      const updated = [...completedNumbers, num];
      setCompletedNumbers(updated);
      setExpectedNumber((prev) => prev + 1);

      if (num === maxNumber) {
        const totalTime = +((Date.now() - startTime) / 1000).toFixed(1);
        dataService.saveGameResult({
          game: 'Number Sequence',
          difficulty: level === 1 ? 'Gentle (1-4)' : 'Standard (1-6)',
          accuracy: 100,
          responseTime: +(totalTime / maxNumber).toFixed(1),
          score: 490
        });

        setIsCompleted(true);
        try {
          confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
        } catch {}
        speak(`Excellent. Sequence complete.`);
      } else {
        speak(`Next find number ${expectedNumber + 1}.`);
      }
    } else {
      sound.playTryAgain();
      speak(`Look for number ${expectedNumber}.`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
      
      {/* Sleek Header */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-apple">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('patient-home')}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Sequence Memory Path
            </h1>
            <p className="text-xs text-slate-500">
              Touch in order from 1 to {maxNumber}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => speak(`Touch the numbers in order. Looking for number ${expectedNumber}.`)}
            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => initBubbles()}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Target Pill Indicator */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-apple flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Target Node</span>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400">Touch number:</span>
          <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-extrabold shadow-sm">
            {isCompleted ? '✓' : expectedNumber}
          </span>
        </div>
      </div>

      {/* Nodes Field */}
      {!isCompleted ? (
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 max-w-md mx-auto">
            {bubbles.map((num) => {
              const isDone = completedNumbers.includes(num);
              const isTarget = num === expectedNumber;

              return (
                <button
                  key={num}
                  onClick={() => handleBubbleClick(num)}
                  disabled={isDone}
                  className={`w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-3xl font-extrabold text-3xl sm:text-4xl flex items-center justify-center transition-all duration-200 ${
                    isDone
                      ? 'bg-slate-100 dark:bg-slate-800/50 text-slate-300 dark:text-slate-600 border border-transparent scale-90'
                      : isTarget
                      ? 'bg-indigo-600 text-white shadow-apple-glow scale-105 cursor-pointer ring-4 ring-indigo-100 dark:ring-indigo-950'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:shadow-apple-hover cursor-pointer'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-8 h-8 text-emerald-500" /> : num}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 mx-auto flex items-center justify-center">
            <Trophy className="w-8 h-8 animate-bounce" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Focus Sequence Accomplished
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Working memory ordering completed with precision.
          </p>

          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setLevel((prev) => (prev === 1 ? 2 : 1));
                initBubbles(level === 1 ? 2 : 1);
              }}
              className="py-2.5 px-6 rounded-full bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              {level === 1 ? 'Try Level 2 (1 to 6)' : 'Play Again'}
            </button>
            <button
              onClick={() => setActiveTab('patient-home')}
              className="py-2.5 px-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
