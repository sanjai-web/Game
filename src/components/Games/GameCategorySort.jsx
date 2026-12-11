import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { dataService } from '../../services/dataService';
import confetti from 'canvas-confetti';
import { ArrowLeft, Volume2, Sparkles, Trophy, CheckCircle2, RotateCcw } from 'lucide-react';

const CATEGORY_ROUNDS = [
  {
    basketA: { id: 'fruits', label: 'Sweet Fruits', icon: '🍎' },
    basketB: { id: 'flowers', label: 'Garden Flowers', icon: '🌸' },
    items: [
      { id: 'item-1', name: 'Red Apple', emoji: '🍎', category: 'fruits' },
      { id: 'item-2', name: 'Fresh Rose', emoji: '🌹', category: 'flowers' },
      { id: 'item-3', name: 'Yellow Banana', emoji: '🍌', category: 'fruits' },
      { id: 'item-4', name: 'Tulip Blossom', emoji: '🌷', category: 'flowers' },
      { id: 'item-5', name: 'Juicy Orange', emoji: '🍊', category: 'fruits' },
      { id: 'item-6', name: 'Bright Sunflower', emoji: '🌻', category: 'flowers' },
    ]
  },
  {
    basketA: { id: 'kitchen', label: 'Kitchen Tools', icon: '☕' },
    basketB: { id: 'clothes', label: 'Warm Clothes', icon: '🧣' },
    items: [
      { id: 'item-7', name: 'Teacup', emoji: '☕', category: 'kitchen' },
      { id: 'item-8', name: 'Warm Scarf', emoji: '🧣', category: 'clothes' },
      { id: 'item-9', name: 'Soup Spoon', emoji: '🥄', category: 'kitchen' },
      { id: 'item-10', name: 'Cozy Mittens', emoji: '🧤', category: 'clothes' },
      { id: 'item-11', name: 'Tea Kettle', emoji: '🫖', category: 'kitchen' },
      { id: 'item-12', name: 'Warm Winter Hat', emoji: '🧢', category: 'clothes' },
    ]
  }
];

export default function GameCategorySort() {
  const { setActiveTab, speak } = useApp();
  const [roundIdx, setRoundIdx] = useState(0);
  const [itemIdx, setItemIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedBasket, setSelectedBasket] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [isComplete, setIsComplete] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  const currentRound = CATEGORY_ROUNDS[roundIdx];
  const currentItem = currentRound.items[itemIdx];

  useEffect(() => {
    if (!isComplete && currentItem) {
      speak(`Does ${currentItem.name} belong in ${currentRound.basketA.label} or ${currentRound.basketB.label}?`);
    }
  }, [itemIdx, roundIdx]);

  const handleBasketChoose = (basketId) => {
    if (selectedBasket !== null) return;
    setSelectedBasket(basketId);

    const isMatch = basketId === currentItem.category;

    if (isMatch) {
      sound.playSuccess();
      setFeedback('correct');
      setScore((prev) => prev + 1);
      speak(`Right! ${currentItem.name} belongs here!`);

      setTimeout(() => {
        if (itemIdx < currentRound.items.length - 1) {
          setItemIdx((prev) => prev + 1);
          setSelectedBasket(null);
          setFeedback(null);
        } else {
          finishGame();
        }
      }, 1500);
    } else {
      sound.playTryAgain();
      setFeedback('incorrect');
      speak(`Let's think. Take another gentle look at the item.`);
      setTimeout(() => {
        setSelectedBasket(null);
        setFeedback(null);
      }, 1300);
    }
  };

  const finishGame = () => {
    setIsComplete(true);
    const accuracy = Math.round(((score + 1) / currentRound.items.length) * 100);

    dataService.saveGameResult({
      game: 'Category & Semantic Sort',
      difficulty: 'Standard',
      accuracy,
      responseTime: 2.9,
      score: 530
    });

    try {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } catch {}

    speak(`Terrific sorting! You organized all items into their proper categories.`);
  };

  const resetGame = () => {
    setRoundIdx((prev) => (prev === 0 ? 1 : 0));
    setItemIdx(0);
    setScore(0);
    setSelectedBasket(null);
    setFeedback(null);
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
                Category & Semantic Sorting
              </h1>
              <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                Memory Fluency
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Item {itemIdx + 1} of {currentRound.items.length}
            </p>
          </div>
        </div>

        <button
          onClick={() => speak(`Does ${currentItem?.name} belong to ${currentRound.basketA.label} or ${currentRound.basketB.label}?`)}
          className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      {!isComplete ? (
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-7 sm:p-9 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-8">
          
          {/* Active Item to Sort */}
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Where does this item belong?
            </span>
            
            <div className="w-36 h-36 mx-auto my-4 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border-2 border-slate-200/80 dark:border-slate-700 flex flex-col items-center justify-center shadow-sm animate-bounce">
              <span className="text-6xl">{currentItem.emoji}</span>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-2">
                {currentItem.name}
              </span>
            </div>
          </div>

          {/* 2 Target Baskets */}
          <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto">
            
            {/* Basket A */}
            <button
              onClick={() => handleBasketChoose(currentRound.basketA.id)}
              disabled={selectedBasket !== null}
              className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center justify-center gap-2 ${
                selectedBasket === currentRound.basketA.id
                  ? feedback === 'correct'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 scale-105 shadow-apple-hover'
                    : 'bg-rose-50 border-rose-400'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:shadow-apple-hover'
              }`}
            >
              <span className="text-4xl">{currentRound.basketA.icon}</span>
              <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                {currentRound.basketA.label}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Touch to Place</span>
            </button>

            {/* Basket B */}
            <button
              onClick={() => handleBasketChoose(currentRound.basketB.id)}
              disabled={selectedBasket !== null}
              className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center justify-center gap-2 ${
                selectedBasket === currentRound.basketB.id
                  ? feedback === 'correct'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 scale-105 shadow-apple-hover'
                    : 'bg-rose-50 border-rose-400'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:shadow-apple-hover'
              }`}
            >
              <span className="text-4xl">{currentRound.basketB.icon}</span>
              <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                {currentRound.basketB.label}
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Touch to Place</span>
            </button>

          </div>

        </div>
      ) : (
        /* Completion View */
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
            <Trophy className="w-8 h-8 animate-bounce" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Sorting Mastered!
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You accurately organized all items into their proper semantic categories.
          </p>

          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={resetGame}
              className="py-2.5 px-6 rounded-full bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              Play Another Theme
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
