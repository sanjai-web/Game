import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { X, PhoneCall } from 'lucide-react';
import { AnimatedZenFlower } from './AnimatedIllustrations';

export default function CalmModal() {
  const { calmModalOpen, setCalmModalOpen, patientProfile, speak } = useApp();
  const [phase, setPhase] = useState('Inhale gently');
  const [callInitiated, setCallInitiated] = useState(false);

  useEffect(() => {
    if (!calmModalOpen) return;

    sound.playCalmChime();

    const interval = setInterval(() => {
      setPhase((prev) => {
        if (prev === 'Inhale gently') return 'Hold softly';
        if (prev === 'Hold softly') return 'Exhale slowly';
        return 'Inhale gently';
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [calmModalOpen]);

  if (!calmModalOpen) return null;

  const handleCallCaregiver = () => {
    setCallInitiated(true);
    sound.playSuccess();
    speak(`Connecting to ${patientProfile.caregiverName}. Please stay relaxed, support is on the way.`);
    setTimeout(() => {
      setCallInitiated(false);
    }, 6000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 text-white rounded-[2.5rem] p-8 border border-slate-800 text-center overflow-hidden shadow-2xl">
        
        <button
          onClick={() => setCalmModalOpen(false)}
          className="absolute top-6 right-6 p-2 rounded-full bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1 mb-6">
          <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
            Zen Respiration
          </span>
          <h2 className="text-2xl font-bold tracking-tight">You are safe and supported.</h2>
          <p className="text-xs text-slate-400">
            Take a gentle, rhythmic breath together.
          </p>
        </div>

        {/* Animated Zen Flower Respiration Iris */}
        <div className="relative w-48 h-48 mx-auto mb-6 flex flex-col items-center justify-center">
          <div className="animate-apple-breathe flex items-center justify-center">
            <AnimatedZenFlower className="w-40 h-40" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-extrabold text-white tracking-wider bg-slate-900/80 px-3 py-1 rounded-full border border-indigo-400/40 backdrop-blur-md">
              {phase}
            </span>
          </div>
        </div>

        {/* Caregiver Connect */}
        <div className="pt-4 border-t border-slate-800">
          <p className="text-[11px] text-slate-400 mb-3">
            Primary Contact: <strong className="text-white">{patientProfile.caregiverName}</strong>
          </p>
          
          <button
            onClick={handleCallCaregiver}
            className={`w-full py-3.5 px-6 rounded-full font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm ${
              callInitiated
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-slate-900 hover:bg-slate-100'
            }`}
          >
            <PhoneCall className={`w-4 h-4 ${callInitiated ? 'animate-bounce' : ''}`} />
            <span>{callInitiated ? 'Contacting Caregiver...' : 'Touch to Call Caregiver'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
