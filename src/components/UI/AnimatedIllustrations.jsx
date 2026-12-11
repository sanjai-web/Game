import React from 'react';

/**
 * Modern Apple / Linear style animated SVG illustrations
 * High-definition, responsive, 60fps lightweight animations
 */

// 1. Animated Neural Synapse Bloom (For Hero & Cognitive Sections)
export function AnimatedBrainBloom({ className = "w-44 h-44" }) {
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Ambient Pulsing Aura */}
      <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500/20 via-violet-500/20 to-cyan-400/20 blur-2xl animate-pulse"></div>

      <svg viewBox="0 0 200 200" className="w-full h-full relative z-10" fill="none">
        <defs>
          <linearGradient id="neuralGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#818cf8" />
            <stop offset="50%" stop-color="#6366f1" />
            <stop offset="100%" stop-color="#06b6d4" />
          </linearGradient>
          <linearGradient id="leafGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#4f46e5" />
            <stop offset="100%" stop-color="#a855f7" />
          </linearGradient>
          <filter id="bloomGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Orbit Rings with Continuous Rotation */}
        <circle 
          cx="100" 
          cy="100" 
          r="78" 
          stroke="url(#neuralGrad)" 
          strokeWidth="1.5" 
          strokeDasharray="6 8" 
          opacity="0.35"
          className="animate-[spin_40s_linear_infinite]"
          style={{ transformOrigin: 'center' }}
        />
        <circle 
          cx="100" 
          cy="100" 
          r="62" 
          stroke="#818cf8" 
          strokeWidth="1" 
          strokeDasharray="4 6" 
          opacity="0.25"
          className="animate-[spin_25s_linear_infinite_reverse]"
          style={{ transformOrigin: 'center' }}
        />

        {/* Central Brain Bloom Base */}
        <path
          d="M 100 148 C 65 148 45 125 45 95 C 45 70 65 52 86 60 C 95 64 100 75 100 82 C 100 75 105 64 114 60 C 135 52 155 70 155 95 C 155 125 135 148 100 148 Z"
          fill="url(#leafGrad)"
          opacity="0.9"
          filter="url(#bloomGlow)"
          className="animate-[pulse_4s_ease-in-out_infinite]"
        />

        {/* Neural Synapse Pathways */}
        {/* Left Hemispheric Synapse */}
        <path
          d="M 68 90 Q 75 105 92 110"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M 80 75 Q 72 88 84 98"
          stroke="#c7d2fe"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* Right Hemispheric Synapse */}
        <path
          d="M 132 90 Q 125 105 108 110"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M 120 75 Q 128 88 116 98"
          stroke="#c7d2fe"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.75"
        />

        {/* Core Heart Blossom */}
        <path
          d="M 100 132 C 100 132 82 115 82 98 C 82 86 91 79 100 88 C 109 79 118 86 118 98 C 118 115 100 132 100 132 Z"
          fill="#38bdf8"
          filter="url(#bloomGlow)"
          className="animate-[bounce_3s_ease-in-out_infinite]"
        />

        {/* Floating Memory Synapse Sparkles */}
        <circle cx="100" cy="58" r="4.5" fill="#facc15" className="animate-ping" style={{ animationDuration: '3s' }} />
        <circle cx="65" cy="55" r="3.5" fill="#38bdf8" className="animate-pulse" style={{ animationDuration: '2s' }} />
        <circle cx="135" cy="55" r="3.5" fill="#a855f7" className="animate-pulse" style={{ animationDuration: '2.5s' }} />
        <circle cx="50" cy="115" r="3" fill="#34d399" className="animate-pulse" style={{ animationDuration: '1.8s' }} />
        <circle cx="150" cy="115" r="3" fill="#38bdf8" className="animate-pulse" style={{ animationDuration: '2.2s' }} />
      </svg>
    </div>
  );
}

// 2. Animated Apple-style Activity Rings (Concentric glowing progress rings)
export function AnimatedActivityRings({ cognitive = 85, routine = 60, calm = 100, size = 110 }) {
  const center = size / 2;
  const strokeWidth = 8;
  
  const r1 = center - strokeWidth;
  const r2 = r1 - strokeWidth - 4;
  const r3 = r2 - strokeWidth - 4;

  const circ1 = 2 * Math.PI * r1;
  const circ2 = 2 * Math.PI * r2;
  const circ3 = 2 * Math.PI * r3;

  const offset1 = circ1 - (cognitive / 100) * circ1;
  const offset2 = circ2 - (routine / 100) * circ2;
  const offset3 = circ3 - (calm / 100) * circ3;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        <defs>
          <linearGradient id="ringGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fa5252" />
            <stop offset="100%" stop-color="#ff8787" />
          </linearGradient>
          <linearGradient id="ringGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#12b886" />
            <stop offset="100%" stop-color="#38d9a9" />
          </linearGradient>
          <linearGradient id="ringGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#228be6" />
            <stop offset="100%" stop-color="#74c0fc" />
          </linearGradient>
        </defs>

        {/* Background track rings */}
        <circle cx={center} cy={center} r={r1} stroke="#fa5252" strokeWidth={strokeWidth} opacity="0.18" fill="none" />
        <circle cx={center} cy={center} r={r2} stroke="#12b886" strokeWidth={strokeWidth} opacity="0.18" fill="none" />
        <circle cx={center} cy={center} r={r3} stroke="#228be6" strokeWidth={strokeWidth} opacity="0.18" fill="none" />

        {/* Animated Fill Rings */}
        <circle
          cx={center}
          cy={center}
          r={r1}
          stroke="url(#ringGrad1)"
          strokeWidth={strokeWidth}
          strokeDasharray={circ1}
          strokeDashoffset={offset1}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-1000 ease-out"
        />
        <circle
          cx={center}
          cy={center}
          r={r2}
          stroke="url(#ringGrad2)"
          strokeWidth={strokeWidth}
          strokeDasharray={circ2}
          strokeDashoffset={offset2}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-1000 ease-out delay-150"
        />
        <circle
          cx={center}
          cy={center}
          r={r3}
          stroke="url(#ringGrad3)"
          strokeWidth={strokeWidth}
          strokeDasharray={circ3}
          strokeDashoffset={offset3}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-1000 ease-out delay-300"
        />
      </svg>
    </div>
  );
}

// 3. Animated Floating Memory Cards (For Card Pairing & Games)
export function AnimatedCardPairIllustration() {
  return (
    <div className="relative w-28 h-28 flex items-center justify-center select-none">
      {/* Background card with slight tilt */}
      <div className="absolute w-18 h-24 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 shadow-md transform -rotate-12 -translate-x-2 -translate-y-1 animate-[pulse_3s_ease-in-out_infinite] border border-white/20 flex items-center justify-center text-2xl">
        <span>🌸</span>
      </div>
      {/* Foreground card hovering */}
      <div className="absolute w-18 h-24 rounded-2xl bg-white dark:bg-slate-800 shadow-xl transform rotate-6 translate-x-2 translate-y-1 border-2 border-indigo-500/40 flex flex-col items-center justify-center text-2xl animate-[bounce_4s_ease-in-out_infinite]">
        <span>🌸</span>
        <span className="text-[8px] font-bold text-indigo-600 mt-1 uppercase">Match</span>
      </div>
      {/* Sparkle */}
      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-400 animate-ping opacity-75"></div>
    </div>
  );
}

// 4. Animated Nostalgic Camera / Memory Keepsake
export function AnimatedMemoryKeepsake() {
  return (
    <div className="relative w-28 h-28 flex items-center justify-center select-none">
      <div className="w-20 h-22 rounded-2xl bg-white dark:bg-slate-800 p-2 shadow-lg border border-slate-200 dark:border-slate-700 transform rotate-[-4deg] animate-[bounce_5s_ease-in-out_infinite]">
        <div className="w-full h-14 rounded-xl bg-gradient-to-br from-indigo-200 to-purple-200 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center overflow-hidden relative">
          <span className="text-2xl animate-pulse">👨‍👩‍👧</span>
        </div>
        <div className="mt-1.5 h-1.5 w-10 bg-indigo-500/40 rounded-full mx-auto"></div>
      </div>
      {/* Floating Heart */}
      <div className="absolute -top-1 right-2 text-rose-500 text-lg animate-[bounce_2s_ease-in-out_infinite]">
        ❤️
      </div>
    </div>
  );
}

// 5. Animated Zen Lotus Flower (For Calm Breathing)
export function AnimatedZenFlower({ className = "w-36 h-36" }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-xl animate-pulse"></div>
      <svg viewBox="0 0 100 100" className="w-full h-full relative z-10" fill="none">
        <defs>
          <linearGradient id="petalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#6366f1" />
          </linearGradient>
        </defs>
        
        {/* Outer Petals rotating softly */}
        <g className="animate-[spin_20s_linear_infinite]" style={{ transformOrigin: 'center' }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={deg}
              cx="50"
              cy="28"
              rx="9"
              ry="20"
              fill="url(#petalGrad)"
              opacity="0.6"
              transform={`rotate(${deg} 50 50)`}
            />
          ))}
        </g>

        {/* Inner Core expanding & contracting */}
        <circle cx="50" cy="50" r="14" fill="#ffffff" opacity="0.9" className="animate-[pulse_3s_ease-in-out_infinite]" />
        <circle cx="50" cy="50" r="7" fill="#38bdf8" />
      </svg>
    </div>
  );
}
