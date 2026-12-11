import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { aiCompanion } from '../../services/aiCompanionService';
import AnimeStoryCompanion from './AnimeStoryCompanion';
import { 
  X, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Heart, 
  Send, 
  RotateCcw, 
  Home, 
  Users, 
  Award, 
  ShieldCheck, 
  Loader2 
} from 'lucide-react';

export default function IdentityStoryModal({ isOpen, onClose }) {
  const { patientProfile, setActiveTab, speak } = useApp();
  const [topic, setTopic] = useState('who_am_i');
  const [customQuestion, setCustomQuestion] = useState('');
  const [story, setStory] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const fetchStory = async (selectedTopic, query = '') => {
    setTopic(selectedTopic);
    sound.stopSpeaking();
    setIsSpeaking(false);
    sound.playCardFlip();

    // If 'who_am_i' and full life story was stored in profile, load it directly
    if (selectedTopic === 'who_am_i' && patientProfile.aiGeneratedStory) {
      setStory(patientProfile.aiGeneratedStory);
      setLoading(false);
      sound.speak(patientProfile.aiGeneratedStory);
      setIsSpeaking(true);
      return;
    }

    setLoading(true);
    try {
      const result = await aiCompanion.askCompanion(query, selectedTopic);
      setStory(result);
      
      // Auto-narrate the story with patient-friendly pace
      sound.speak(result);
      setIsSpeaking(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchStory('who_am_i');
    } else {
      sound.stopSpeaking();
      setIsSpeaking(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;
    fetchStory('custom', customQuestion);
    setCustomQuestion('');
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      sound.stopSpeaking();
      setIsSpeaking(false);
    } else {
      sound.speak(story);
      setIsSpeaking(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-2xl animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2.5rem] p-5 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
        
        {/* Ambient Top Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-indigo-500/20 via-violet-500/15 to-transparent rounded-full blur-3xl pointer-events-none"></div>

        {/* Close Button */}
        <button
          onClick={() => {
            sound.stopSpeaking();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 transition-colors z-20"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Patient Identity Header Banner */}
        <div className="relative z-10 flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3.5">
            <div className="relative shrink-0">
              <img
                src={patientProfile.avatar}
                alt={patientProfile.name}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover ring-2 ring-indigo-200 dark:ring-indigo-900 shadow-md"
              />
              <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 ring-2 ring-white dark:ring-slate-900 rounded-full"></span>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold uppercase tracking-wider border border-indigo-200/60 dark:border-indigo-800/60 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  <span>AI Memory Anchor</span>
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {patientProfile.name}
              </h2>
            </div>
          </div>

          <div className="pr-10 text-right hidden sm:block">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">
              Safe & Protected in your home
            </span>
          </div>
        </div>

        {/* Animated Anime Story Companion with Synchronized Lip-Sync & Scenery */}
        <div className="relative z-10 py-3">
          <AnimeStoryCompanion 
            isSpeaking={isSpeaking} 
            topic={topic} 
            patientName={patientProfile.preferredName || patientProfile.name}
            onPoke={() => {
              speak(`I am right here with you, ${patientProfile.preferredName || patientProfile.name}. Everything is safe.`);
            }}
          />
        </div>

        {/* Targeted Re-Orientation Action Pills */}
        <div className="relative z-10 pb-2 flex flex-wrap gap-1.5 text-xs font-bold">
          <button
            onClick={() => fetchStory('who_am_i')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
              topic === 'who_am_i'
                ? 'bg-indigo-600 text-white shadow-sm font-extrabold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Who Am I?</span>
          </button>

          <button
            onClick={() => fetchStory('where_am_i')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
              topic === 'where_am_i'
                ? 'bg-emerald-600 text-white shadow-sm font-extrabold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Where Am I?</span>
          </button>

          <button
            onClick={() => fetchStory('family')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
              topic === 'family'
                ? 'bg-purple-600 text-white shadow-sm font-extrabold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>My Family</span>
          </button>

          <button
            onClick={() => fetchStory('career')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
              topic === 'career'
                ? 'bg-amber-600 text-white shadow-sm font-extrabold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>My Life & Passions</span>
          </button>
        </div>

        {/* Narrative Display Box (Scrollable with Extra Large, High-Legibility Typography) */}
        <div className="relative z-10 flex-1 overflow-y-auto pr-1 my-1 space-y-3">
          {loading ? (
            <div className="h-36 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-7 h-7 text-indigo-500 animate-spin" />
              <p className="text-xs font-semibold">Gathering your cherished story with love...</p>
            </div>
          ) : (
            <div className="p-4 sm:p-5 rounded-3xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/50 dark:border-slate-700/50">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>
                    {topic === 'where_am_i' 
                      ? 'Safe Home Re-Anchor' 
                      : topic === 'family' 
                      ? 'Family Love & Bond' 
                      : topic === 'career' 
                      ? 'Life Work & Achievements' 
                      : 'Your Loving Identity'}
                  </span>
                </span>
                
                <button
                  onClick={toggleSpeech}
                  className="flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeaking ? 'Pause Voice' : 'Read to Me'}</span>
                </button>
              </div>

              <div className="text-slate-800 dark:text-slate-100 text-sm sm:text-base leading-relaxed whitespace-pre-line font-medium font-sans">
                {story}
              </div>
            </div>
          )}
        </div>

        {/* Ask AI Any Gentle Question */}
        <div className="relative z-10 pt-2.5 border-t border-slate-100 dark:border-slate-800">
          <form onSubmit={handleCustomSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder="Ask anything, e.g. 'Where is my daughter?' or 'Tell me about my garden'..."
              className="flex-1 px-4 py-2 rounded-full text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={loading || !customQuestion.trim()}
              className="w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors shadow-sm"
              title="Ask AI"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5 px-1">
            <span>Always remember: You are deeply loved, safe, and protected.</span>
            <button
              type="button"
              onClick={() => {
                sound.stopSpeaking();
                onClose();
                setActiveTab('story-creator');
              }}
              className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              <span>Customize in AI Story Studio</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
