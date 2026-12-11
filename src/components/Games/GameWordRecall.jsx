import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { dataService } from '../../services/dataService';
import confetti from 'canvas-confetti';
import { ArrowLeft, RotateCcw, Volume2, Sparkles, CheckCircle2, Trophy } from 'lucide-react';

const RECALL_QUESTIONS = [
  {
    id: 'q1',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=500',
    prompt: 'What drink is in this cup?',
    correctAnswer: 'Coffee / Tea',
    options: ['Coffee / Tea', 'Cold Soda', 'Ice Cream']
  },
  {
    id: 'q2',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=500',
    prompt: 'What warm food is fresh from the oven?',
    correctAnswer: 'Bread Loaf',
    options: ['Fresh Salad', 'Bread Loaf', 'Soup']
  },
  {
    id: 'q3',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&q=80&w=500',
    prompt: 'What surprise gift has a ribbon?',
    correctAnswer: 'Gift Box',
    options: ['Gift Box', 'Kitchen Pot', 'Telephone']
  },
  {
    id: 'q4',
    image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=500',
    prompt: 'What outdoor vehicle has pedals and two wheels?',
    correctAnswer: 'Bicycle',
    options: ['Airplane', 'Bicycle', 'Train']
  },
  {
    id: 'q5',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=500',
    prompt: 'What flower is blooming in the garden?',
    correctAnswer: 'Red Rose',
    options: ['Cactus', 'Red Rose', 'Pine Cone']
  }
];

export default function GameWordRecall() {
  const { setActiveTab, speak } = useApp();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [score, setScore] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [isComplete, setIsComplete] = useState(false);

  const currentQ = RECALL_QUESTIONS[currentIndex];

  useEffect(() => {
    setStartTime(Date.now());
    speak(currentQ.prompt);
  }, [currentIndex]);

  const handleSelectOption = (option) => {
    if (selectedOption !== null) return;

    setSelectedOption(option);

    if (option === currentQ.correctAnswer) {
      sound.playSuccess();
      setIsCorrect(true);
      setScore((prev) => prev + 1);
      speak(`Correct, it is ${option}`);

      setTimeout(() => {
        if (currentIndex < RECALL_QUESTIONS.length - 1) {
          setCurrentIndex((prev) => prev + 1);
          setSelectedOption(null);
          setIsCorrect(null);
        } else {
          finishGame();
        }
      }, 1600);
    } else {
      sound.playTryAgain();
      setIsCorrect(false);
      speak(`Take another look at the photo.`);
      setTimeout(() => {
        setSelectedOption(null);
        setIsCorrect(null);
      }, 1400);
    }
  };

  const finishGame = () => {
    setIsComplete(true);
    const accuracy = Math.round(((score + 1) / RECALL_QUESTIONS.length) * 100);
    
    dataService.saveGameResult({
      game: 'Picture Recall',
      difficulty: 'Standard',
      accuracy,
      responseTime: 3.1,
      score: 520
    });

    try {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } catch {}

    speak(`Great job. You recognized all items.`);
  };

  const resetGame = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsCorrect(null);
    setScore(0);
    setIsComplete(false);
    setStartTime(Date.now());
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
              Visual Object Recall
            </h1>
            <p className="text-xs text-slate-500">
              Card {currentIndex + 1} of {RECALL_QUESTIONS.length}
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

      {/* Main Focus Card */}
      {!isComplete ? (
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-6">
          
          <div className="relative max-w-sm mx-auto overflow-hidden rounded-3xl shadow-md border border-slate-200/60 dark:border-slate-700">
            <img
              src={currentQ.image}
              alt="Recall"
              className="w-full h-56 sm:h-64 object-cover"
            />
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {currentQ.prompt}
          </h2>

          {/* Option Pills */}
          <div className="flex flex-col gap-3 max-w-md mx-auto">
            {currentQ.options.map((option) => {
              const isSelected = selectedOption === option;
              let style = 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-indigo-400 hover:bg-indigo-50/50';

              if (isSelected) {
                if (isCorrect) {
                  style = 'bg-emerald-600 text-white border-emerald-600 shadow-sm';
                } else {
                  style = 'bg-rose-500 text-white border-rose-500';
                }
              }

              return (
                <button
                  key={option}
                  onClick={() => handleSelectOption(option)}
                  disabled={selectedOption !== null}
                  className={`py-3.5 px-6 rounded-2xl font-bold text-base transition-all duration-200 flex items-center justify-between ${style}`}
                >
                  <span>{option}</span>
                  {isSelected && isCorrect && <CheckCircle2 className="w-5 h-5 text-white" />}
                </button>
              );
            })}
          </div>

        </div>
      ) : (
        /* Completion View */
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 mx-auto flex items-center justify-center">
            <Trophy className="w-8 h-8 animate-bounce" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Exercise Complete
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Visual object recognition stimuli completed with high accuracy.
          </p>

          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={resetGame}
              className="py-2.5 px-6 rounded-full bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              Play Again
            </button>
            <button
              onClick={() => setActiveTab('patient-home')}
              className="py-2.5 px-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200"
            >
              Return Home
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
