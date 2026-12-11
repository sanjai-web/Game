import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { dataService } from '../../services/dataService';
import { sound } from '../../utils/soundEngine';
import { X, Lock, ShieldCheck, KeyRound } from 'lucide-react';

export default function CaregiverPinModal({ isOpen, onClose }) {
  const { executeRoleSwitch, speak } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (dataService.verifyCaregiverPin(pin)) {
      sound.playSuccess();
      executeRoleSwitch('caregiver');
      onClose();
      setPin('');
      setError(false);
    } else {
      sound.playTryAgain();
      setError(true);
      speak("Incorrect caregiver pin. Please try again.");
    }
  };

  const handleDigit = (digit) => {
    if (pin.length < 4) {
      sound.playCardFlip();
      const updated = pin + digit;
      setPin(updated);
      if (updated.length === 4) {
        if (dataService.verifyCaregiverPin(updated)) {
          sound.playSuccess();
          executeRoleSwitch('caregiver');
          onClose();
          setPin('');
          setError(false);
        } else {
          sound.playTryAgain();
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 1000);
        }
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[2.5rem] p-7 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-2xl text-center">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center mb-4 border border-indigo-100 dark:border-indigo-900">
          <KeyRound className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Caregiver Portal Lock
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Protects senior patients from accidental clinical settings changes.
        </p>

        {/* PIN Dots Display */}
        <div className="flex justify-center gap-3 my-6">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                idx < pin.length
                  ? 'bg-indigo-600 border-indigo-600 scale-110'
                  : 'border-slate-300 dark:border-slate-700'
              } ${error ? 'bg-rose-500 border-rose-500 animate-shake' : ''}`}
            ></div>
          ))}
        </div>

        {error && (
          <p className="text-xs font-bold text-rose-500 mb-3 animate-pulse">
            Incorrect PIN. Default is 1234.
          </p>
        )}

        {/* Number Pad for Easy Touch on Tablet / Touchscreen */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto mb-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(String(num))}
              className="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-lg active:scale-95 transition-all shadow-sm"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPin('')}
            className="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-500 font-bold text-xs active:scale-95 transition-all"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-lg active:scale-95 transition-all shadow-sm"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => setPin((prev) => prev.slice(0, -1))}
            className="h-12 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-500 font-bold text-xs active:scale-95 transition-all"
          >
            ⌫
          </button>
        </div>

        <span className="text-[10px] text-slate-400 font-medium">
          Default Caregiver PIN: <strong>1234</strong>
        </span>

      </div>
    </div>
  );
}
