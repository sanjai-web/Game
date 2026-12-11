import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { 
  Calendar, 
  ArrowUpRight,
  Flame,
  Volume2,
  Brain,
  BookHeart,
  CheckCircle2,
  Sun,
  CloudSun,
  Music2,
  Sparkles,
  Mic
} from 'lucide-react';
import { 
  AnimatedActivityRings, 
  AnimatedCardPairIllustration, 
  AnimatedMemoryKeepsake 
} from '../UI/AnimatedIllustrations';
import ThreeDNeuralCanvas from '../UI/ThreeDNeuralCanvas';
import TiltCard3D from '../UI/TiltCard3D';

export default function PatientHome() {
  const { 
    patientProfile, 
    setActiveTab, 
    speak, 
    setCalmModalOpen, 
    setIdentityModalOpen 
  } = useApp();
  const [selectedMood, setSelectedMood] = useState('calm');
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  const now = new Date();
  const timeGreeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const formattedDate = now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  const moods = [
    { id: 'great', label: 'Feeling Great', icon: '✨', speech: "It's wonderful to see your bright spirits today!" },
    { id: 'calm', label: 'Peaceful', icon: '🌿', speech: "Peaceful moments help our thoughts stay clear and rested." },
    { id: 'tired', label: 'Resting', icon: '☕', speech: "Take your time and rest gently whenever you wish." },
    { id: 'help', label: 'Need Support', icon: '💙', speech: "You are surrounded by care and love. We are right here with you." }
  ];

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood.id);
    sound.playCardFlip();
    speak(mood.speech);
  };

  const toggleAmbientSound = () => {
    sound.playCalmChime();
    setAmbientPlaying(!ambientPlaying);
    speak(ambientPlaying ? "Ambient calming chimes paused." : "Playing calming ambient chimes.");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in bg-mesh">
      
      {/* Apple Health Style Hero Header with Real 3D WebGL Neural Globe */}
      <section className="relative overflow-hidden rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-apple p-7 sm:p-10 transition-all duration-300">
        
        {/* Ambient Gradient Glows */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-indigo-500/15 via-violet-500/10 to-transparent rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          {/* Patient Profile & Greeting */}
          <div className="flex items-center gap-5 sm:gap-6">
            <div className="relative shrink-0">
              <img
                src={patientProfile.avatar}
                alt={patientProfile.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-indigo-50 dark:ring-slate-800 shadow-md"
              />
              <span className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 ring-2 ring-white dark:ring-slate-900 rounded-full"></span>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formattedDate}</span>
                <span className="text-slate-300 dark:text-slate-600">•</span>
                <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <CloudSun className="w-3.5 h-3.5 text-amber-500" />
                  72°F Pleasant
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {timeGreeting}, {patientProfile.preferredName || patientProfile.name}
              </h1>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-1">
                Your cognitive companion is ready for today's gentle stimulation.
              </p>
            </div>
          </div>

          {/* Interactive 3D WebGL Neural Sphere & Concentric Activity Rings */}
          <div className="flex items-center gap-4 self-center md:self-auto">
            
            {/* Apple Activity Rings with Legend */}
            <div className="hidden lg:flex items-center gap-3 p-3.5 rounded-3xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700 shadow-sm">
              <AnimatedActivityRings cognitive={92} routine={60} calm={100} size={80} />
              <div className="flex flex-col text-[10px] font-bold space-y-1">
                <span className="flex items-center gap-1 text-rose-500">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span> 92% Focus
                </span>
                <span className="flex items-center gap-1 text-emerald-500">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> 60% Routine
                </span>
                <span className="flex items-center gap-1 text-cyan-500">
                  <span className="w-2 h-2 rounded-full bg-cyan-500"></span> 100% Calm
                </span>
              </div>
            </div>

            {/* Real 3D Interactive WebGL Neural Synapse Canvas */}
            <div className="shrink-0 flex flex-col items-center">
              <ThreeDNeuralCanvas className="w-36 h-36 sm:w-44 sm:h-44" />
              <span className="text-[9px] font-bold text-indigo-500/80 uppercase tracking-widest -mt-2">
                3D Neural Globe
              </span>
            </div>

          </div>

        </div>

        {/* Quick Toolbar: AI Life Story Button, Audio Read, Streak, Ambient Calm Chimes */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          
          {/* AI Who Am I Primary Re-Anchor Button */}
          <button
            onClick={() => {
              setIdentityModalOpen(true);
              speak(`Opening your AI Life Story. Here is who you are, ${patientProfile.preferredName || patientProfile.name}.`);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 hover:from-indigo-500 hover:to-violet-500 text-white text-xs sm:text-sm font-extrabold shadow-md shadow-indigo-500/25 transition-all hover:scale-105 active:scale-95 border border-indigo-400/30"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
            <span>Who Am I? • My Life Story</span>
          </button>

          {/* AI Voice Assistance dedicated button */}
          <button
            onClick={() => {
              setActiveTab('ai-assistant');
              speak("Opening AI Voice Assistant.");
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-500/20 hover:scale-105 active:scale-95"
          >
            <Mic className="w-3.5 h-3.5 text-white" />
            <span>AI Voice Assistance</span>
          </button>

          {/* AI Story Studio dedicated button */}
          <button
            onClick={() => {
              setActiveTab('story-creator');
              speak("Opening AI Life Story Studio.");
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-200/80 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>AI Story Studio</span>
          </button>

          <button
            onClick={() => speak(`${timeGreeting}, ${patientProfile.name}. Today is ${formattedDate}. You are doing wonderful.`)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all shadow-sm"
          >
            <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>Read Aloud</span>
          </button>

          <button
            onClick={toggleAmbientSound}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all border shadow-sm ${
              ambientPlaying 
                ? 'bg-indigo-600 text-white border-indigo-600' 
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200/60 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Music2 className="w-3.5 h-3.5" />
            <span>{ambientPlaying ? 'Calming Chime ON' : 'Play Zen Ambient Sound'}</span>
          </button>

          <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-300/40 text-amber-900 dark:text-amber-200 text-xs font-extrabold">
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>6-Day Memory Streak</span>
          </div>
        </div>

        {/* Minimalist Mood Check-in Bar */}
        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Daily Well-Being Check
            </span>
            <span className="text-xs text-slate-500">Touch how you feel today</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {moods.map((m) => (
              <button
                key={m.id}
                onClick={() => handleMoodSelect(m)}
                className={`py-3 px-4 rounded-2xl border text-left transition-all duration-200 flex items-center gap-3 ${
                  selectedMood === m.id
                    ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 shadow-sm'
                    : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                <span className="text-xl">{m.icon}</span>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

      </section>

      {/* Apple Bento Grid with Real 3D Perspective Tilt Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Daily Cognitive Journey
            </h2>
            <p className="text-xs text-slate-500">Hover or touch any 3D card to begin</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          
          {/* Card 1: Cognitive Brain Games with 3D Tilt */}
          <TiltCard3D
            onClick={() => {
              setActiveTab('game-hub');
              speak("Opening Cognitive Brain Training Suite.");
            }}
            className="group rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 shadow-apple hover:shadow-apple-hover flex flex-col justify-between min-h-[270px]"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-indigo-500/10 to-violet-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform"></div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 p-3 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center">
                  <Brain className="w-6 h-6 group-hover:scale-110 transition-transform" />
                </div>
                
                {/* Animated Card Pair Art */}
                <div className="shrink-0 -my-3">
                  <AnimatedCardPairIllustration />
                </div>
              </div>

              <span className="text-[11px] font-bold tracking-wider uppercase text-indigo-600 dark:text-indigo-400">
                Cognitive Stimulation • 6 Games
              </span>
              <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
                Brain Training Games
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                Card pairing, clock time, object recall, melody echo, and category sorting calibrated with AI.
              </p>
            </div>

            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <span>Explore 3D games suite</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </TiltCard3D>

          {/* Card 2: Cherished Memory Vault with 3D Tilt */}
          <TiltCard3D
            onClick={() => {
              setActiveTab('memory-vault');
              speak("Opening your Cherished Family Album.");
            }}
            className="group rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 shadow-apple hover:shadow-apple-hover flex flex-col justify-between min-h-[270px]"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-purple-500/10 to-rose-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform"></div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 p-3 border border-purple-100 dark:border-purple-900 flex items-center justify-center">
                  <BookHeart className="w-6 h-6 group-hover:scale-110 transition-transform" />
                </div>

                <div className="shrink-0 -my-3">
                  <AnimatedMemoryKeepsake />
                </div>
              </div>

              <span className="text-[11px] font-bold tracking-wider uppercase text-purple-600 dark:text-purple-400">
                Reminiscence Therapy
              </span>
              <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
                Family & Memory Album
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                Familiar photographs of loved ones, family bonds, and warm spoken reassurance.
              </p>
            </div>

            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-purple-600 dark:text-purple-400">
              <span>View photos</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </TiltCard3D>

          {/* Card 3: Daily Routine & Medication with 3D Tilt */}
          <TiltCard3D
            onClick={() => {
              setActiveTab('daily-routine');
              speak("Opening today's schedule and medication reminders.");
            }}
            className="group rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 shadow-apple hover:shadow-apple-hover flex flex-col justify-between min-h-[250px]"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform"></div>

            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 p-3 border border-emerald-100 dark:border-emerald-900 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 group-hover:scale-110 transition-transform" />
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

              <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
                Daily Living Companion
              </span>
              <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
                Routine & Reminders
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                Medication schedule, hydration milestones, and activity reminders with acoustic feedback.
              </p>
            </div>

            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span>View checklist</span>
            </div>
          </TiltCard3D>

          {/* Card 4: Calm Zen Breath with 3D Tilt */}
          <TiltCard3D
            onClick={() => {
              setCalmModalOpen(true);
              speak("Let's take a calm, gentle breath together.");
            }}
            className="group rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 shadow-apple hover:shadow-apple-hover flex flex-col justify-between min-h-[250px]"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform"></div>

            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 p-3 border border-cyan-100 dark:border-cyan-900 flex items-center justify-center">
                  <Sun className="w-6 h-6 group-hover:scale-110 transition-transform" />
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

              <span className="text-[11px] font-bold tracking-wider uppercase text-cyan-600 dark:text-cyan-400">
                Anxiety & Sundowning Care
              </span>
              <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
                Calm & Breathe
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                Guided relaxation orb and instantaneous one-touch caregiver connect when comfort is needed.
              </p>
            </div>

            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs font-bold text-cyan-600 dark:text-cyan-400">
              <span>Begin breathing</span>
            </div>
          </TiltCard3D>

          {/* Card 5: Compassionate AI Voice Assistant with 3D Tilt */}
          <TiltCard3D
            onClick={() => {
              setActiveTab('ai-assistant');
              speak("Opening your AI Voice Companion.");
            }}
            className="group rounded-[2.5rem] bg-gradient-to-br from-emerald-900/90 via-teal-950 to-slate-900 text-white border border-emerald-500/30 p-8 shadow-apple hover:shadow-apple-hover flex flex-col justify-between min-h-[250px]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <Mic className="w-5 h-5 animate-pulse" />
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold uppercase tracking-wider">
                  Live Voicebot
                </span>
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-white">
                Compassionate Voice Assistant
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Talk directly aloud with your AI companion. Ask "Where am I?", talk about your family, or chat like a close friend for calm comfort.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-emerald-300">
              <span>Start talking with voice</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </TiltCard3D>

          {/* Card 6: AI Life Story Studio with 3D Tilt */}
          <TiltCard3D
            onClick={() => {
              setActiveTab('story-creator');
              speak("Opening AI Life Story Studio.");
            }}
            className="group rounded-[2.5rem] bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 text-white border border-indigo-500/30 p-8 shadow-apple hover:shadow-apple-hover flex flex-col justify-between min-h-[250px]"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="p-2.5 rounded-2xl bg-indigo-500/20 text-amber-300 border border-indigo-400/30">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </span>
                <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[10px] font-bold uppercase tracking-wider">
                  Story Engine
                </span>
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-white">
                Personalized Life Story Studio
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Enter names, cherished memories, loved ones, and life career. Groq AI generates an empowering narrative to reassure {patientProfile.name}.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-bold text-indigo-300">
              <span>Open Story Studio</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </TiltCard3D>

        </div>
      </section>

    </div>
  );
}
