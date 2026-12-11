import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { dataService } from '../../services/dataService';
import confetti from 'canvas-confetti';
import { ArrowLeft, Volume2, Music, Sparkles, Trophy, Play, RotateCcw } from 'lucide-react';

const CHIME_BELLS = [
  { id: 0, note: 'Do (C)', freq: 523.25, color: 'bg-rose-500', glow: 'shadow-rose-500/40', text: 'Ruby Chime' },
  { id: 1, note: 'Mi (E)', freq: 659.25, color: 'bg-amber-500', glow: 'shadow-amber-500/40', text: 'Amber Chime' },
  { id: 2, note: 'Sol (G)', freq: 783.99, color: 'bg-emerald-500', glow: 'shadow-emerald-500/40', text: 'Emerald Chime' },
  { id: 3, note: 'Do (High C)', freq: 1046.50, color: 'bg-indigo-500', glow: 'shadow-indigo-500/40', text: 'Sapphire Chime' },
];

export default function GameMelodyEcho() {
  const { setActiveTab, speak } = useApp();
  const [sequence, setSequence] = useState([0, 2]); // Initial melody: 2 notes
  const [userSequence, setUserSequence] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBell, setActiveBell] = useState(null);
  const [round, setRound] = useState(1);
  const [isComplete, setIsComplete] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  // Synthesize single chime tone
  const playBellTone = (freq) => {
    try {
      sound.init();
      if (!sound.ctx) return;
      const osc = sound.ctx.createOscillator();
      const gain = sound.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, sound.ctx.currentTime);

      gain.gain.setValueAtTime(0.12, sound.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, sound.ctx.currentTime + 0.8);

      osc.connect(gain);
      gain.connect(sound.ctx.destination);

      osc.start();
      osc.stop(sound.ctx.currentTime + 0.8);
    } catch {}
  };

  const playSequence = (seq = sequence) => {
    setIsPlaying(true);
    setUserSequence([]);
    speak("Listen to the chime bells.");

    seq.forEach((bellId, index) => {
      setTimeout(() => {
        const bell = CHIME_BELLS[bellId];
        playBellTone(bell.freq);
        setActiveBell(bellId);

        setTimeout(() => {
          setActiveBell(null);
          if (index === seq.length - 1) {
            setIsPlaying(false);
            speak("Now touch the bells in that same melody.");
          }
        }, 500);
      }, (index + 1) * 800);
    });
  };

  useEffect(() => {
    playSequence();
  }, [round]);

  const handleBellTap = (bellId) => {
    if (isPlaying || isComplete) return;

    const bell = CHIME_BELLS[bellId];
    playBellTone(bell.freq);
    setActiveBell(bellId);
    setTimeout(() => setActiveBell(null), 300);

    const nextUserSeq = [...userSequence, bellId];
    setUserSequence(nextUserSeq);

    const stepIndex = nextUserSeq.length - 1;

    if (bellId === sequence[stepIndex]) {
      // Correct step
      if (nextUserSeq.length === sequence.length) {
        sound.playSuccess();
        
        if (round < 3) {
          // Advance to next round with 1 more note
          setTimeout(() => {
            setRound((prev) => prev + 1);
            const newSeq = round === 1 ? [0, 1, 2] : [0, 2, 1, 3];
            setSequence(newSeq);
          }, 1200);
        } else {
          // Finish game
          finishGame();
        }
      }
    } else {
      // Gentle retry
      sound.playTryAgain();
      speak("Let's listen to the chime melody again.");
      setTimeout(() => {
        playSequence();
      }, 1000);
    }
  };

  const finishGame = () => {
    setIsComplete(true);
    dataService.saveGameResult({
      game: 'Musical Chime Echo',
      difficulty: 'Adaptive Standard',
      accuracy: 100,
      responseTime: 2.8,
      score: 550
    });

    try {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } catch {}

    speak(`Beautiful musical recall! Your auditory memory is sharp and harmonious.`);
  };

  const resetGame = () => {
    setRound(1);
    setSequence([0, 2]);
    setUserSequence([]);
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
                Musical Chime Echo
              </h1>
              <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Auditory Stimulation
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Round {round} of 3 • Repeat the soothing melody
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => playSequence()}
            disabled={isPlaying}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-100 transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-indigo-600" />
            <span>Hear Again</span>
          </button>
        </div>
      </div>

      {!isComplete ? (
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 sm:p-10 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-8">
          
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isPlaying ? 'Listening to Melody...' : 'Your Turn: Touch the Bells in Order'}
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
              {isPlaying ? '🎵 Harmony in Motion' : 'Tap the bells to play the echo'}
            </h2>
          </div>

          {/* 4 Chime Bells Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto">
            {CHIME_BELLS.map((bell) => {
              const isPulsing = activeBell === bell.id;

              return (
                <button
                  key={bell.id}
                  onClick={() => handleBellTap(bell.id)}
                  disabled={isPlaying}
                  className={`h-36 sm:h-40 rounded-3xl ${bell.color} text-white p-4 flex flex-col items-center justify-between transition-all duration-200 shadow-md ${
                    isPulsing 
                      ? 'scale-105 brightness-125 ring-4 ring-white shadow-2xl' 
                      : 'hover:scale-102 hover:brightness-105 cursor-pointer opacity-95'
                  }`}
                >
                  <Music className={`w-6 h-6 ${isPulsing ? 'animate-bounce' : ''}`} />
                  <span className="font-extrabold text-base tracking-wide">{bell.note}</span>
                  <span className="text-[10px] font-semibold opacity-80">{bell.text}</span>
                </button>
              );
            })}
          </div>

          {/* Progress Indicators */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {sequence.map((_, idx) => (
              <span
                key={idx}
                className={`w-3 h-3 rounded-full transition-all ${
                  idx < userSequence.length ? 'bg-indigo-600 scale-110' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              ></span>
            ))}
          </div>

        </div>
      ) : (
        /* Completion View */
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-purple-50 text-purple-600 mx-auto flex items-center justify-center">
            <Trophy className="w-8 h-8 animate-bounce" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Harmonious Melody Recalled!
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Auditory memory stimulated through melodic sequence echo.
          </p>

          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={resetGame}
              className="py-2.5 px-6 rounded-full bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              Play Melody Again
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
