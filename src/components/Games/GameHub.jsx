import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ArrowLeft, 
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import TiltCard3D from '../UI/TiltCard3D';

export default function GameHub() {
  const { setActiveTab, speak } = useApp();

  const games = [
    {
      id: 'game-memory',
      title: 'Memory Card Pairing',
      category: 'Visual Working Memory',
      description: 'Flip and match familiar animal, garden, and household pairs with dynamic difficulty scaling.',
      icon: '🃏',
      gradient: 'from-indigo-500/10 via-violet-500/5 to-transparent',
      borderColor: 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-400',
      badge: 'Visual Memory',
      badgeClass: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200/60 dark:border-indigo-800/60'
    },
    {
      id: 'game-words',
      title: 'Visual Object Recall',
      category: 'Anomia & Object Recognition',
      description: 'Identify everyday cheerful items and tools from photographs with calm voice reading assistance.',
      icon: '🔍',
      gradient: 'from-blue-500/10 via-cyan-500/5 to-transparent',
      borderColor: 'border-slate-200/80 dark:border-slate-800 hover:border-blue-400',
      badge: 'Word Naming',
      badgeClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200/60 dark:border-blue-800/60'
    },
    {
      id: 'game-pattern',
      title: 'Number Sequence Path',
      category: 'Visual Scanning & Attention',
      description: 'Follow and tap ascending glowing sequence nodes to stimulate mental tracking and focus.',
      icon: '🔢',
      gradient: 'from-amber-500/10 via-orange-500/5 to-transparent',
      borderColor: 'border-slate-200/80 dark:border-slate-800 hover:border-amber-400',
      badge: 'Attention Span',
      badgeClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/60'
    },
    {
      id: 'game-clock',
      title: 'Clock & Time Orientation',
      category: 'Clock Drawing & Executive Function',
      description: 'Match analog clock faces to daily morning, garden, and dinner routines.',
      icon: '⏰',
      gradient: 'from-purple-500/10 via-fuchsia-500/5 to-transparent',
      borderColor: 'border-slate-200/80 dark:border-slate-800 hover:border-purple-400',
      badge: 'Executive Time',
      badgeClass: 'bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-purple-200/60 dark:border-purple-800/60'
    },
    {
      id: 'game-sort',
      title: 'Category & Semantic Sort',
      category: 'CST Semantic Categorization',
      description: 'Sort garden flowers, fresh fruits, kitchen tools, and clothing into matching baskets.',
      icon: '🧺',
      gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
      borderColor: 'border-slate-200/80 dark:border-slate-800 hover:border-emerald-400',
      badge: 'Semantic Fluency',
      badgeClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/60'
    },
    {
      id: 'game-melody',
      title: 'Musical Chime Echo',
      category: 'Music Therapy & Auditory Memory',
      description: 'Listen to calming harmonic bell melodies and repeat the soothing sequence.',
      icon: '🎵',
      gradient: 'from-rose-500/10 via-pink-500/5 to-transparent',
      borderColor: 'border-slate-200/80 dark:border-slate-800 hover:border-rose-400',
      badge: 'Auditory Memory',
      badgeClass: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border-rose-200/60 dark:border-rose-900/60'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in bg-mesh">
      
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-white dark:bg-slate-900 p-7 sm:p-9 rounded-[2.5rem] border border-slate-200/80 dark:border-slate-800 shadow-apple flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex items-center gap-4">
          <button
            onClick={() => setActiveTab('patient-home')}
            className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Cognitive Stimulation Suite
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200/60">
                6 Clinical Games
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Evidence-based Alzheimer's and dementia cognitive rehabilitation exercises
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200/60 flex items-center gap-1.5 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AI Dynamic Pacing Active</span>
          </span>
        </div>
      </div>

      {/* Grid of 6 Games with 3D Tilt */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {games.map((g) => (
          <TiltCard3D
            key={g.id}
            maxTilt={8}
            scale={1.03}
            onClick={() => {
              setActiveTab(g.id);
              speak(`Starting ${g.title}`);
            }}
            className={`group bg-white dark:bg-slate-900 rounded-[2.2rem] p-7 border ${g.borderColor} shadow-apple hover:shadow-apple-hover flex flex-col justify-between`}
          >
            {/* Subtle card aura */}
            <div className={`absolute top-0 right-0 w-44 h-44 bg-gradient-to-br ${g.gradient} rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500`}></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <span className="text-4xl p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700 shadow-sm group-hover:scale-110 transition-transform">
                  {g.icon}
                </span>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${g.badgeClass}`}>
                  {g.badge}
                </span>
              </div>

              <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {g.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {g.description}
              </p>
            </div>

            <div className="relative z-10 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <span>Play 3D exercise</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </TiltCard3D>
        ))}
      </div>

    </div>
  );
}
