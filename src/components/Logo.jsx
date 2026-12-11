import React from 'react';

export default function Logo({ size = 'default', showTagline = true, className = '' }) {
  const iconSize = size === 'large' ? 'w-12 h-12 rounded-2xl' : size === 'small' ? 'w-7 h-7 rounded-lg' : 'w-9 h-9 rounded-xl';
  const titleSize = size === 'large' ? 'text-2xl' : size === 'small' ? 'text-base' : 'text-xl';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Sleek Minimalist Squircle Icon */}
      <div className={`relative ${iconSize} shrink-0 bg-slate-900 dark:bg-white flex items-center justify-center shadow-sm overflow-hidden border border-slate-800 dark:border-slate-200`}>
        {/* Subtle gradient glow inside */}
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 via-violet-500 to-cyan-400 opacity-80"></div>
        <div className="relative w-4 h-4 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center shadow-sm">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className={`${titleSize} font-extrabold tracking-tight text-slate-900 dark:text-white`}>
            Mind<span className="text-indigo-600 dark:text-indigo-400">Bloom</span>
          </span>
          <span className="px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
            AI Care
          </span>
        </div>
        {showTagline && (
          <span className="text-[11px] font-medium tracking-tight text-slate-500 dark:text-slate-400">
            Cognitive Precision & Memory
          </span>
        )}
      </div>
    </div>
  );
}
