import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { dataService } from '../../services/dataService';
import confetti from 'canvas-confetti';
import { ArrowLeft, Clock, Volume2, Sparkles, CheckCircle2, Trophy, RotateCcw } from 'lucide-react';

const CLOCK_QUESTIONS = [
  {
    id: 'ct-1',
    activity: 'Morning Breakfast & Tea',
    prompt: 'Which clock shows 8:00 AM for Breakfast?',
    targetTime: '8:00 AM',
    options: [
      { id: 'opt-1', hourAngle: 240, minuteAngle: 0, label: '8:00 AM', isCorrect: true },
      { id: 'opt-2', hourAngle: 90, minuteAngle: 0, label: '3:00 PM', isCorrect: false },
      { id: 'opt-3', hourAngle: 180, minuteAngle: 0, label: '6:00 PM', isCorrect: false },
    ]
  },
  {
    id: 'ct-2',
    activity: 'Sunny Afternoon Walk',
    prompt: 'Which clock shows 2:00 PM for the garden walk?',
    targetTime: '2:00 PM',
    options: [
      { id: 'opt-1', hourAngle: 0, minuteAngle: 0, label: '12:00 PM', isCorrect: false },
      { id: 'opt-2', hourAngle: 60, minuteAngle: 0, label: '2:00 PM', isCorrect: true },
      { id: 'opt-3', hourAngle: 270, minuteAngle: 0, label: '9:00 PM', isCorrect: false },
    ]
  },
  {
    id: 'ct-3',
    activity: 'Evening Dinner & Family Chat',
    prompt: 'Which clock shows 7:00 PM for dinner?',
    targetTime: '7:00 PM',
    options: [
      { id: 'opt-1', hourAngle: 210, minuteAngle: 0, label: '7:00 PM', isCorrect: true },
      { id: 'opt-2', hourAngle: 120, minuteAngle: 0, label: '4:00 PM', isCorrect: false },
      { id: 'opt-3', hourAngle: 300, minuteAngle: 0, label: '10:00 PM', isCorrect: false },
    ]
  },
  {
    id: 'ct-4',
    activity: 'Peaceful Bedtime Rest',
    prompt: 'Which clock shows 10:00 PM for bedtime?',
    targetTime: '10:00 PM',
    options: [
      { id: 'opt-1', hourAngle: 150, minuteAngle: 0, label: '5:00 PM', isCorrect: false },
      { id: 'opt-2', hourAngle: 30, minuteAngle: 0, label: '1:00 PM', isCorrect: false },
      { id: 'opt-3', hourAngle: 300, minuteAngle: 0, label: '10:00 PM', isCorrect: true },
    ]
  }
];

// SVG Analog Clock Face Component
function AnalogClockFace({ hourAngle, minuteAngle, size = 130 }) {
  const center = size / 2;
  const radius = center - 8;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto select-none">
      {/* Outer Rim */}
      <circle cx={center} cy={center} r={radius} fill="#ffffff" stroke="#e2e8f0" strokeWidth="3" />
      <circle cx={center} cy={center} r={radius - 4} fill="#f8fafc" />

      {/* 12, 3, 6, 9 Hour markers */}
      <text x={center} y={22} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#334155">12</text>
      <text x={size - 18} y={center + 4} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#334155">3</text>
      <text x={center} y={size - 10} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#334155">6</text>
      <text x={18} y={center + 4} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#334155">9</text>

      {/* Hour Hand */}
      <line
        x1={center}
        y1={center}
        x2={center}
        y2={center - (radius * 0.52)}
        stroke="#0f172a"
        strokeWidth="4"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} ${center} ${center})`}
      />

      {/* Minute Hand */}
      <line
        x1={center}
        y1={center}
        x2={center}
        y2={center - (radius * 0.72)}
        stroke="#6366f1"
        strokeWidth="2.5"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle} ${center} ${center})`}
      />

      {/* Center Pin */}
      <circle cx={center} cy={center} r="4" fill="#6366f1" />
    </svg>
  );
}

export default function GameClockTime() {
  const { setActiveTab, speak } = useApp();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  const currentQ = CLOCK_QUESTIONS[currentIdx];

  useEffect(() => {
    setStartTime(Date.now());
    speak(currentQ.prompt);
  }, [currentIdx]);

  const handleSelect = (option) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(option);

    if (option.isCorrect) {
      sound.playSuccess();
      setIsCorrect(true);
      setScore((prev) => prev + 1);
      speak(`Wonderful! That is ${currentQ.targetTime} for ${currentQ.activity}!`);

      setTimeout(() => {
        if (currentIdx < CLOCK_QUESTIONS.length - 1) {
          setCurrentIdx((prev) => prev + 1);
          setSelectedOpt(null);
          setIsCorrect(null);
        } else {
          finishGame();
        }
      }, 1600);
    } else {
      sound.playTryAgain();
      setIsCorrect(false);
      speak(`Look closely at where the hour hand is pointing.`);
      setTimeout(() => {
        setSelectedOpt(null);
        setIsCorrect(null);
      }, 1400);
    }
  };

  const finishGame = () => {
    setIsComplete(true);
    const accuracy = Math.round(((score + 1) / CLOCK_QUESTIONS.length) * 100);
    
    dataService.saveGameResult({
      game: 'Clock & Time Orientation',
      difficulty: 'Standard',
      accuracy,
      responseTime: 3.4,
      score: 510
    });

    try {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } catch {}

    speak(`Terrific time orientation! You matched all daily activity clocks.`);
  };

  const resetGame = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setIsCorrect(null);
    setScore(0);
    setIsComplete(false);
    setStartTime(Date.now());
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-apple">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('game-hub')}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Clock & Time Orientation
              </h1>
              <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Executive Care
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Activity {currentIdx + 1} of {CLOCK_QUESTIONS.length}
            </p>
          </div>
        </div>

        <button
          onClick={() => speak(currentQ.prompt)}
          className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      {/* Main Clock Challenge Card */}
      {!isComplete ? (
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-7 sm:p-9 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-6">
          
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-3 py-1 rounded-full">
              {currentQ.activity}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-3">
              {currentQ.prompt}
            </h2>
          </div>

          {/* 3 Clock Face Options */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto pt-2">
            {currentQ.options.map((opt) => {
              const isSelected = selectedOpt === opt;
              let btnBorder = 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:shadow-apple-hover';

              if (isSelected) {
                btnBorder = opt.isCorrect 
                  ? 'border-emerald-500 ring-4 ring-emerald-100 dark:ring-emerald-950' 
                  : 'border-rose-500 ring-4 ring-rose-100';
              }

              return (
                <button
                  key={opt.id}
                  onClick={() => handleSelect(opt)}
                  disabled={selectedOpt !== null}
                  className={`p-5 rounded-3xl bg-slate-50/50 dark:bg-slate-800/40 border-2 transition-all flex flex-col items-center justify-center gap-3 ${btnBorder}`}
                >
                  <AnalogClockFace hourAngle={opt.hourAngle} minuteAngle={opt.minuteAngle} />
                  
                  <div className="flex items-center gap-1.5 font-bold text-sm text-slate-800 dark:text-slate-200">
                    <span>{opt.label}</span>
                    {isSelected && opt.isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  </div>
                </button>
              );
            })}
          </div>

        </div>
      ) : (
        /* Completion View */
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 mx-auto flex items-center justify-center">
            <Trophy className="w-8 h-8 animate-bounce" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Time Orientation Complete
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You successfully recognized all clock hand positions and daily schedule times.
          </p>

          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={resetGame}
              className="py-2.5 px-6 rounded-full bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              Play Again
            </button>
            <button
              onClick={() => setActiveTab('game-hub')}
              className="py-2.5 px-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200"
            >
              Games Hub
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
