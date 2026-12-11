import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { dataService } from '../../services/dataService';
import confetti from 'canvas-confetti';
import { 
  ArrowLeft, 
  RotateCcw, 
  Sparkles, 
  Trophy, 
  Volume2,
  CheckCircle,
  Sliders
} from 'lucide-react';

const CARD_THEMES = {
  animals: [
    { id: 'cat', icon: '🐱', label: 'Cat' },
    { id: 'dog', icon: '🐶', label: 'Dog' },
    { id: 'bird', icon: '🐦', label: 'Bird' },
    { id: 'bunny', icon: '🐰', label: 'Rabbit' },
    { id: 'butterfly', icon: '🦋', label: 'Butterfly' },
    { id: 'dolphin', icon: '🐬', label: 'Dolphin' },
  ],
  nature: [
    { id: 'sun', icon: '☀️', label: 'Sun' },
    { id: 'rose', icon: '🌹', label: 'Rose' },
    { id: 'tree', icon: '🌳', label: 'Tree' },
    { id: 'flower', icon: '🌸', label: 'Blossom' },
    { id: 'apple', icon: '🍎', label: 'Apple' },
    { id: 'rainbow', icon: '🌈', label: 'Rainbow' },
  ],
  household: [
    { id: 'teacup', icon: '☕', label: 'Teacup' },
    { id: 'clock', icon: '⏰', label: 'Clock' },
    { id: 'book', icon: '📖', label: 'Book' },
    { id: 'house', icon: '🏡', label: 'Home' },
    { id: 'lamp', icon: '💡', label: 'Lamp' },
    { id: 'key', icon: '🔑', label: 'Key' },
  ]
};

export default function GameMemoryMatch() {
  const { setActiveTab, speak } = useApp();
  const [difficulty, setDifficulty] = useState('Standard');
  const [theme, setTheme] = useState('animals');
  
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedIds, setMatchedIds] = useState([]);
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameStats, setGameStats] = useState(null);

  const initializeGame = (diff = difficulty, thm = theme) => {
    sound.playCardFlip();
    const pairCount = diff === 'Gentle' ? 2 : diff === 'Standard' ? 3 : 4;
    const selectedItems = CARD_THEMES[thm].slice(0, pairCount);
    
    const deck = [...selectedItems, ...selectedItems].map((item, index) => ({
      ...item,
      uniqueKey: `${item.id}-${index}`
    }));

    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    setCards(deck);
    setFlippedIndices([]);
    setMatchedIds([]);
    setMoves(0);
    setStartTime(Date.now());
    setElapsedSeconds(0);
    setIsGameOver(false);
    setGameStats(null);

    speak(`Find the matching pairs. There are ${pairCount} pairs to match.`);
  };

  useEffect(() => {
    initializeGame();
  }, [difficulty, theme]);

  useEffect(() => {
    if (!startTime || isGameOver) return;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime, isGameOver]);

  const handleCardClick = (index) => {
    if (flippedIndices.length === 2 || flippedIndices.includes(index)) return;
    const clickedCard = cards[index];
    if (matchedIds.includes(clickedCard.id)) return;

    sound.playCardFlip();
    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((prev) => prev + 1);
      const firstCard = cards[newFlipped[0]];
      const secondCard = cards[newFlipped[1]];

      if (firstCard.id === secondCard.id) {
        sound.playSuccess();
        const newMatched = [...matchedIds, firstCard.id];
        setMatchedIds(newMatched);
        setFlippedIndices([]);
        speak(`Match found: ${firstCard.label}`);

        const targetPairs = difficulty === 'Gentle' ? 2 : difficulty === 'Standard' ? 3 : 4;
        if (newMatched.length === targetPairs) {
          triggerGameCompletion(targetPairs, moves + 1);
        }
      } else {
        sound.playTryAgain();
        setTimeout(() => {
          setFlippedIndices([]);
        }, 1100);
      }
    }
  };

  const triggerGameCompletion = (targetPairs, totalMoves) => {
    const totalTimeSec = Math.max(1, Math.floor((Date.now() - startTime) / 1000));
    const avgResponseTime = +(totalTimeSec / totalMoves).toFixed(1);
    const accuracy = Math.round((targetPairs / totalMoves) * 100);
    const score = Math.max(100, Math.round((1000 / totalTimeSec) * 10 + accuracy * 3));

    let adaptiveRecommendation = difficulty;
    if (accuracy >= 85 && avgResponseTime <= 3.5) {
      adaptiveRecommendation = difficulty === 'Gentle' ? 'Standard' : 'Advanced';
    } else if (accuracy < 60 || avgResponseTime > 6.0) {
      adaptiveRecommendation = difficulty === 'Advanced' ? 'Standard' : 'Gentle';
    }

    const stats = {
      game: 'Memory Match',
      difficulty,
      accuracy,
      responseTime: avgResponseTime,
      totalTime: totalTimeSec,
      score,
      adaptiveRecommendation
    };

    setGameStats(stats);
    setIsGameOver(true);
    dataService.saveGameResult(stats);

    try {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } catch {}

    speak(`Well done. You paired all items with ${accuracy} percent accuracy.`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
      
      {/* Sleek Top Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-apple">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('patient-home')}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Memory Card Pairing
            </h1>
            <p className="text-xs text-slate-500">Touch cards to reveal and pair</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => speak("Flip the cards one by one to find pictures that match.")}
            className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200"
            title="Read instructions"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => initializeGame()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Modern Segmented Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-apple text-xs">
        
        {/* Difficulty Segments */}
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
          {['Gentle', 'Standard', 'Advanced'].map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-1.5 rounded-full transition-all ${
                difficulty === d
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm font-bold'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Theme Pills */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setTheme('animals')}
            className={`px-3 py-1.5 rounded-full font-medium transition-all ${theme === 'animals' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-bold' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Animals
          </button>
          <button
            onClick={() => setTheme('nature')}
            className={`px-3 py-1.5 rounded-full font-medium transition-all ${theme === 'nature' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-bold' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Nature
          </button>
          <button
            onClick={() => setTheme('household')}
            className={`px-3 py-1.5 rounded-full font-medium transition-all ${theme === 'household' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-bold' : 'text-slate-500 hover:text-slate-900'}`}
          >
            Objects
          </button>
        </div>

      </div>

      {/* Minimalist Apple-style HUD */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-apple">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Pairs Found</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            {matchedIds.length} / {difficulty === 'Gentle' ? 2 : difficulty === 'Standard' ? 3 : 4}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-apple">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Moves</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            {moves}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-apple">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Time</span>
          <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
            {elapsedSeconds}s
          </p>
        </div>
      </div>

      {/* Cards Grid */}
      <div className={`grid gap-4 ${
        cards.length <= 4 
          ? 'grid-cols-2 max-w-sm mx-auto' 
          : cards.length === 6 
          ? 'grid-cols-2 sm:grid-cols-3 max-w-xl mx-auto' 
          : 'grid-cols-2 sm:grid-cols-4 max-w-3xl mx-auto'
      }`}>
        {cards.map((card, idx) => {
          const isFlipped = flippedIndices.includes(idx) || matchedIds.includes(card.id);
          const isMatched = matchedIds.includes(card.id);

          return (
            <button
              key={card.uniqueKey}
              onClick={() => handleCardClick(idx)}
              disabled={isMatched || flippedIndices.length === 2}
              className={`h-36 sm:h-40 rounded-3xl p-4 flex flex-col items-center justify-center transition-all duration-300 focus:outline-none ${
                isFlipped
                  ? isMatched
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-500 scale-[0.98]'
                    : 'bg-white dark:bg-slate-800 border-2 border-indigo-500 scale-105 shadow-apple-hover'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 hover:shadow-apple-hover cursor-pointer'
              }`}
            >
              {isFlipped ? (
                <div className="flex flex-col items-center justify-center animate-fade-in">
                  <span className="text-5xl mb-2">{card.icon}</span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {card.label}
                  </span>
                  {isMatched && (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      Matched
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-300 dark:text-slate-700">
                  <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    Touch
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Completion Modal */}
      {isGameOver && gameStats && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center">
              <Trophy className="w-8 h-8 animate-bounce" />
            </div>

            <div>
              <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Session Complete
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Gentle memory stimulation logged successfully.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl text-center">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400">Accuracy</span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{gameStats.accuracy}%</p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400">Speed</span>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{gameStats.responseTime}s</p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => initializeGame()}
                className="w-full py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-all"
              >
                Play Again
              </button>
              <button
                onClick={() => setActiveTab('patient-home')}
                className="w-full py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-all"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
