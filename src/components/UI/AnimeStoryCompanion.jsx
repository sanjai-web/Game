import React, { useState, useEffect } from 'react';
import { Sparkles, Heart, Volume2, Music, Sun, Home, Users, Briefcase } from 'lucide-react';

export default function AnimeStoryCompanion({ 
  isSpeaking = false, 
  topic = 'who_am_i', 
  patientName = 'Ashok',
  onPoke 
}) {
  const [blink, setBlink] = useState(false);
  const [mouthFrame, setMouthFrame] = useState(0); // 0 = smile, 1 = slight open, 2 = speak open
  const [poked, setPoked] = useState(false);

  // Natural blinking effect
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 160);
    }, 3800 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  // Synchronized mouth animation when speech is playing
  useEffect(() => {
    let interval;
    if (isSpeaking) {
      interval = setInterval(() => {
        setMouthFrame(prev => (prev + 1) % 4);
      }, 140);
    } else {
      setMouthFrame(0);
    }
    return () => clearInterval(interval);
  }, [isSpeaking]);

  const handleCompanionClick = () => {
    setPoked(true);
    setTimeout(() => setPoked(false), 1000);
    if (onPoke) onPoke();
  };

  // Topic specific theme colors and background scenery
  const getTopicScenery = () => {
    switch (topic) {
      case 'where_am_i':
        return {
          title: "Safe Home Veranda",
          badgeBg: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30",
          skyGradient: "from-emerald-950/70 via-teal-900/60 to-slate-950",
          icon: <Home className="w-3.5 h-3.5 text-emerald-400" />,
          accentGlow: "bg-emerald-500/25",
          hint: `Resting peacefully in your safe home with ${patientName}`
        };
      case 'family':
        return {
          title: "Cherished Family Hearth",
          badgeBg: "bg-purple-500/20 text-purple-300 border-purple-400/30",
          skyGradient: "from-purple-950/70 via-rose-950/50 to-slate-950",
          icon: <Users className="w-3.5 h-3.5 text-rose-400" />,
          accentGlow: "bg-rose-500/25",
          hint: "Lakshmi, Sanjai & Diya are always here for you"
        };
      case 'career':
        return {
          title: "Life Achievements & Engineering",
          badgeBg: "bg-amber-500/20 text-amber-300 border-amber-400/30",
          skyGradient: "from-amber-950/70 via-orange-950/50 to-slate-950",
          icon: <Briefcase className="w-3.5 h-3.5 text-amber-400" />,
          accentGlow: "bg-amber-500/25",
          hint: "35 Years of Respected Electrical Engineering"
        };
      default:
        return {
          title: "Golden Memories & Who You Are",
          badgeBg: "bg-indigo-500/20 text-indigo-300 border-indigo-400/30",
          skyGradient: "from-indigo-950/70 via-violet-950/60 to-slate-950",
          icon: <Sparkles className="w-3.5 h-3.5 text-amber-300" />,
          accentGlow: "bg-indigo-500/30",
          hint: `Deeply loved and cherished, ${patientName}`
        };
    }
  };

  const scenery = getTopicScenery();

  return (
    <div 
      onClick={handleCompanionClick}
      className={`relative w-full overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b ${scenery.skyGradient} p-4 sm:p-5 shadow-2xl select-none cursor-pointer transition-all duration-500 group`}
    >
      {/* Background Animated Atmosphere: Glowing Sunbeams & Floating Anime Petals */}
      <div className={`absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl pointer-events-none ${scenery.accentGlow} transition-colors duration-700`}></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none"></div>

      {/* Floating Sparkles & Soft Petals */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <span className="absolute top-4 left-6 w-1.5 h-1.5 bg-amber-200 rounded-full animate-ping opacity-60"></span>
        <span className="absolute top-10 right-16 w-2 h-2 bg-indigo-300 rounded-full animate-pulse opacity-50" style={{ animationDuration: '4s' }}></span>
        <span className="absolute bottom-6 left-12 w-1.5 h-1.5 bg-pink-300 rounded-full animate-bounce opacity-40" style={{ animationDuration: '3s' }}></span>
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5">
        
        {/* Animated Anime Character Avatar Canvas */}
        <div className="relative shrink-0 flex flex-col items-center">
          
          {/* Animated Halo Audio Waves when speaking */}
          {isSpeaking && (
            <div className="absolute inset-0 -m-3 rounded-full border-2 border-indigo-400/40 animate-ping pointer-events-none"></div>
          )}

          {/* Character Container with gentle breathing float */}
          <div className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-gradient-to-tr from-indigo-500 via-purple-400 to-pink-400 shadow-xl transition-transform duration-300 ${poked ? 'scale-110 rotate-3' : 'group-hover:scale-105'}`}>
            
            <div className="w-full h-full rounded-full bg-slate-900 overflow-hidden relative border-2 border-white/20">
              
              {/* Anime Character SVG Vector */}
              <svg 
                viewBox="0 0 200 200" 
                className="w-full h-full transition-transform duration-300"
              >
                <defs>
                  {/* Skin Gradient */}
                  <linearGradient id="animeSkin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fff1eb" />
                    <stop offset="100%" stopColor="#fed6cb" />
                  </linearGradient>

                  {/* Soft Blush */}
                  <radialGradient id="animeBlush" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                  </radialGradient>

                  {/* Dark Violet Anime Hair */}
                  <linearGradient id="animeHair" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4338ca" />
                    <stop offset="60%" stopColor="#312e81" />
                    <stop offset="100%" stopColor="#1e1b4b" />
                  </linearGradient>

                  {/* Anime Eyes Gradient */}
                  <linearGradient id="animeEyeIris" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="60%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#1e3a8a" />
                  </linearGradient>
                </defs>

                {/* Back Hair Strands */}
                <path d="M 50 100 Q 30 140 40 180 Q 70 190 80 180 Q 60 140 60 100 Z" fill="url(#animeHair)" />
                <path d="M 150 100 Q 170 140 160 180 Q 130 190 120 180 Q 140 140 140 100 Z" fill="url(#animeHair)" />

                {/* Shoulders & Cozy Care Cardigan */}
                <path d="M 40 200 Q 50 140 100 145 Q 150 140 160 200 Z" fill="#6366f1" />
                <path d="M 85 145 L 100 175 L 115 145 Z" fill="#ffffff" opacity="0.9" />
                <path d="M 97 175 L 103 175 L 100 185 Z" fill="#f43f5e" />

                {/* Neck */}
                <rect x="88" y="115" width="24" height="30" rx="6" fill="url(#animeSkin)" />

                {/* Anime Face Shape (soft chin) */}
                <path d="M 55 75 Q 55 125 100 135 Q 145 125 145 75 Q 145 45 100 45 Q 55 45 55 75 Z" fill="url(#animeSkin)" />

                {/* Soft Cheeks Blush */}
                <ellipse cx="70" cy="100" rx="12" ry="6" fill="url(#animeBlush)" />
                <ellipse cx="130" cy="100" rx="12" ry="6" fill="url(#animeBlush)" />

                {/* Left Eye */}
                {blink ? (
                  // Blinking Eye (gentle curved line)
                  <path d="M 68 88 Q 78 94 88 88" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" fill="none" />
                ) : (
                  // Open Anime Eye with highlights
                  <g>
                    <ellipse cx="78" cy="85" rx="10" ry="13" fill="#ffffff" />
                    <ellipse cx="78" cy="85" rx="8" ry="11" fill="url(#animeEyeIris)" />
                    {/* Pupil */}
                    <circle cx="78" cy="85" r="4.5" fill="#0f172a" />
                    {/* Big Anime Highlight Sparkle */}
                    <circle cx="75" cy="80" r="3.2" fill="#ffffff" />
                    <circle cx="81" cy="90" r="1.5" fill="#ffffff" />
                    {/* Eyelash / Eyelid */}
                    <path d="M 66 80 Q 78 72 90 80" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" fill="none" />
                  </g>
                )}

                {/* Right Eye */}
                {blink ? (
                  // Blinking Eye
                  <path d="M 112 88 Q 122 94 132 88" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" fill="none" />
                ) : (
                  // Open Anime Eye
                  <g>
                    <ellipse cx="122" cy="85" rx="10" ry="13" fill="#ffffff" />
                    <ellipse cx="122" cy="85" rx="8" ry="11" fill="url(#animeEyeIris)" />
                    {/* Pupil */}
                    <circle cx="122" cy="85" r="4.5" fill="#0f172a" />
                    {/* Highlights */}
                    <circle cx="119" cy="80" r="3.2" fill="#ffffff" />
                    <circle cx="125" cy="90" r="1.5" fill="#ffffff" />
                    {/* Eyelash */}
                    <path d="M 110 80 Q 122 72 134 80" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" fill="none" />
                  </g>
                )}

                {/* Gentle Eyebrows */}
                <path d="M 68 70 Q 78 66 88 71" stroke="#312e81" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M 112 71 Q 122 66 132 70" stroke="#312e81" strokeWidth="2" strokeLinecap="round" fill="none" />

                {/* Small Anime Nose */}
                <path d="M 99 94 Q 101 97 99 99" stroke="#e11d48" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6" />

                {/* Dynamic Lip-Sync Mouth */}
                {isSpeaking ? (
                  mouthFrame === 0 ? (
                    // Gentle closed smile
                    <path d="M 92 110 Q 100 115 108 110" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                  ) : mouthFrame === 1 ? (
                    // Small talking oval
                    <ellipse cx="100" cy="111" rx="5" ry="3.5" fill="#be123c" />
                  ) : mouthFrame === 2 ? (
                    // Wide open smiling speaking mouth
                    <path d="M 92 108 Q 100 120 108 108 Q 100 106 92 108 Z" fill="#e11d48" />
                  ) : (
                    // Mid talking
                    <ellipse cx="100" cy="111" rx="6" ry="4" fill="#9f1239" />
                  )
                ) : (
                  // Peaceful smiling resting mouth
                  <path d="M 93 110 Q 100 116 107 110" stroke="#e11d48" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                )}

                {/* Front Hair Bangs with anime highlights */}
                <path d="M 48 70 Q 70 30 100 30 Q 130 30 152 70 Q 135 60 120 70 Q 100 50 80 72 Q 65 60 48 70 Z" fill="url(#animeHair)" />
                {/* Hair Shine Highlight curve */}
                <path d="M 68 45 Q 100 38 132 45" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.75" />
                {/* Side bangs framing cheeks */}
                <path d="M 52 70 Q 56 105 62 115 Q 56 95 52 70 Z" fill="url(#animeHair)" />
                <path d="M 148 70 Q 144 105 138 115 Q 144 95 148 70 Z" fill="url(#animeHair)" />

                {/* Cute Headband or Hair Flower Accent */}
                <circle cx="62" cy="48" r="6" fill="#f43f5e" />
                <circle cx="62" cy="48" r="2.5" fill="#fef08a" />
              </svg>

            </div>

            {/* Speaking Status Pill at base of avatar */}
            <div className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shadow-md whitespace-nowrap flex items-center gap-1 ${
              isSpeaking 
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white animate-pulse' 
                : 'bg-white/20 text-white backdrop-blur-md border border-white/20'
            }`}>
              {isSpeaking ? (
                <>
                  <Volume2 className="w-2.5 h-2.5 text-white animate-bounce" />
                  <span>Narrating</span>
                </>
              ) : (
                <>
                  <Heart className="w-2.5 h-2.5 text-rose-300" />
                  <span>With You</span>
                </>
              )}
            </div>

          </div>

          <span className="text-[10px] font-bold text-slate-300 mt-2.5">
            Aoi • AI Companion
          </span>
        </div>

        {/* Anime Dialogue Speech Bubble */}
        <div className="flex-1 w-full space-y-2">
          
          <div className="flex items-center justify-between">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border shadow-sm ${scenery.badgeBg}`}>
              {scenery.icon}
              <span>{scenery.title}</span>
            </span>

            <span className="text-[10px] text-slate-300 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Live Companion
            </span>
          </div>

          {/* Speech Box */}
          <div className="relative rounded-2xl bg-white/10 dark:bg-slate-900/80 backdrop-blur-md border border-white/15 p-3.5 sm:p-4 text-xs sm:text-sm text-slate-100 leading-relaxed shadow-lg">
            
            {/* Small speech arrow pointing to companion on desktop */}
            <div className="hidden sm:block absolute -left-2 top-6 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-white/10"></div>

            <p className="font-medium text-slate-200">
              {topic === 'where_am_i' ? (
                <span>"Hello <strong>{patientName}</strong>, take a deep, calm breath. You are safe in your own home right now. The room is quiet, the tea is warm, and you are surrounded by care."</span>
              ) : topic === 'family' ? (
                <span>"<strong>{patientName}</strong>, your family loves you more than words can say. Lakshmi, your son Sanjai, and granddaughter Diya hold you in their hearts every second."</span>
              ) : topic === 'career' ? (
                <span>"You have done extraordinary work throughout your 35-year engineering career, <strong>{patientName}</strong>. You brought power and light to so many lives."</span>
              ) : (
                <span>"Hello <strong>{patientName}</strong>! I am right here beside you. Whenever you wonder who you are, remember the lifetime of love, honor, and beauty you have created."</span>
              )}
            </p>

            <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
              <span className="italic">{scenery.hint}</span>
              <span className="text-[10px] text-indigo-300 font-bold group-hover:text-amber-300 transition-colors">
                Touch companion to interact ✨
              </span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
