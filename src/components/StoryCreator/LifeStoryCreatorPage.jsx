import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { aiCompanion } from '../../services/aiCompanionService';
import { dataService } from '../../services/dataService';
import { sound } from '../../utils/soundEngine';
import { 
  Sparkles, 
  Volume2, 
  VolumeX, 
  Save, 
  RotateCcw, 
  Heart, 
  User, 
  Home, 
  Briefcase, 
  Users, 
  Coffee, 
  ShieldCheck, 
  ArrowLeft,
  Loader2,
  CheckCircle2,
  BookOpen
} from 'lucide-react';

export default function LifeStoryCreatorPage() {
  const { patientProfile, setPatientProfile, setActiveTab, setIdentityModalOpen, speak } = useApp();
  
  const bio = patientProfile.biography || {};

  // Form State initialized with active patient profile data
  const [formData, setFormData] = useState({
    name: patientProfile.name || 'Ashok',
    preferredName: patientProfile.preferredName || patientProfile.name || 'Ashok',
    age: patientProfile.age || 72,
    birthPlace: bio.birthPlace || 'Tirupati, Andhra Pradesh',
    formerCareer: bio.formerCareer || 'Chief Electrical Engineer for 35 years',
    familyDetails: bio.spouse || 'Lakshmi (loving wife of 45 years), son Sanjai, granddaughter Diya',
    homeLocation: bio.homeLocation || 'In your peaceful garden house with a sunny veranda',
    favoriteThings: bio.favoriteThings || 'Hot morning filter coffee, classical music, and reading the newspaper',
    reassuranceNote: bio.reassuranceNote || 'You are completely safe, deeply loved, and your family is right beside you.'
  });

  const [generatedStory, setGeneratedStory] = useState(patientProfile.aiGeneratedStory || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync if patientProfile updates
  useEffect(() => {
    if (patientProfile.aiGeneratedStory && !generatedStory) {
      setGeneratedStory(patientProfile.aiGeneratedStory);
    }
  }, [patientProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerateStory = async (e) => {
    if (e) e.preventDefault();
    setIsGenerating(true);
    setSaveSuccess(false);
    sound.playCardFlip();

    setGenerationStep('Connecting to Groq Cloud (llama-3.3-70b-versatile)...');
    
    try {
      setTimeout(() => {
        setGenerationStep('Applying dementia-safe emotional reassurance guardrails...');
      }, 700);

      const story = await aiCompanion.generatePersonalizedStory(formData);
      setGeneratedStory(story);

      // AUTOMATICALLY STORE THE STORY IMMEDIATELY
      const bioUpdates = {
        birthPlace: formData.birthPlace,
        formerCareer: formData.formerCareer,
        spouse: formData.familyDetails,
        homeLocation: formData.homeLocation,
        favoriteThings: formData.favoriteThings,
        reassuranceNote: formData.reassuranceNote
      };

      const updatedProfile = await dataService.saveAiGeneratedStory(story, bioUpdates);
      
      // Update Context Profile
      setPatientProfile(prev => ({
        ...prev,
        ...updatedProfile,
        name: formData.name,
        preferredName: formData.preferredName,
        age: formData.age,
        aiGeneratedStory: story
      }));

      setSaveSuccess(true);
      sound.playMatchCelebration();
      speak(`Your life story has been automatically generated and saved to ${formData.name}'s profile.`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  const handleSaveToProfile = async () => {
    try {
      const bioUpdates = {
        birthPlace: formData.birthPlace,
        formerCareer: formData.formerCareer,
        spouse: formData.familyDetails,
        homeLocation: formData.homeLocation,
        favoriteThings: formData.favoriteThings,
        reassuranceNote: formData.reassuranceNote
      };

      const updatedProfile = await dataService.saveAiGeneratedStory(generatedStory, bioUpdates);
      
      // Update Context
      setPatientProfile(prev => ({
        ...prev,
        ...updatedProfile,
        name: formData.name,
        preferredName: formData.preferredName,
        age: formData.age
      }));

      setSaveSuccess(true);
      sound.playMatchCelebration();
      speak(`Life story successfully saved and bound to ${formData.name}'s profile.`);

      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      sound.stopSpeaking();
      setIsSpeaking(false);
    } else {
      if (!generatedStory) return;
      sound.speak(generatedStory);
      setIsSpeaking(true);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <button
            onClick={() => setActiveTab('patient-home')}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
          
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                AI Life Story Studio
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Memory Re-Orientation & Identity Anchor Engine for <strong className="text-indigo-600 dark:text-indigo-400">{formData.name}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Action Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIdentityModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 transition-all"
          >
            <BookOpen className="w-4 h-4 text-indigo-500" />
            <span>Open "Who Am I?" Modal</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Form Inputs vs AI Generated Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Life Story Details Form (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple space-y-6">
          
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-500" />
              <span>Personal & Family Background Details</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Enter the patient's personal history. Our clinical AI model transforms these details into a soothing, dignity-affirming narrative if they ever lose their memory.
            </p>
          </div>

          <form onSubmit={handleGenerateStory} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Ashok Kumar"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Preferred / Familiar Name
                </label>
                <input
                  type="text"
                  name="preferredName"
                  required
                  value={formData.preferredName}
                  onChange={handleChange}
                  placeholder="e.g. Ashok"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="e.g. 72"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Hometown & Childhood Roots
                </label>
                <input
                  type="text"
                  name="birthPlace"
                  value={formData.birthPlace}
                  onChange={handleChange}
                  placeholder="e.g. Tirupati, Andhra Pradesh"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-indigo-500" />
                <span>Life Career, Passion & Proud Achievements</span>
              </label>
              <textarea
                name="formerCareer"
                rows={2}
                value={formData.formerCareer}
                onChange={handleChange}
                placeholder="e.g. Dedicated Chief Electrical Engineer for 35 years who lit up villages and hospitals"
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-purple-500" />
                <span>Loved Ones & Family Members</span>
              </label>
              <textarea
                name="familyDetails"
                rows={2}
                value={formData.familyDetails}
                onChange={handleChange}
                placeholder="e.g. Loving wife Lakshmi (married 45 years), son Sanjai who visits every Sunday, granddaughter Diya"
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Current Safe Sanctuary (Home)</span>
                </label>
                <input
                  type="text"
                  name="homeLocation"
                  value={formData.homeLocation}
                  onChange={handleChange}
                  placeholder="e.g. In your peaceful garden house with a sunny veranda"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                  <Coffee className="w-3.5 h-3.5 text-amber-500" />
                  <span>Favorite Sensory Comforts & Joys</span>
                </label>
                <input
                  type="text"
                  name="favoriteThings"
                  value={formData.favoriteThings}
                  onChange={handleChange}
                  placeholder="e.g. Hot filter coffee, classical Carnatic music, newspapers"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                <span>Reassurance Message to Patient</span>
              </label>
              <input
                type="text"
                name="reassuranceNote"
                value={formData.reassuranceNote}
                onChange={handleChange}
                placeholder="e.g. You are completely safe, deeply loved, and your family is right beside you."
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                  <span>Generating AI Life Story...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>✨ Generate AI Life Story with Groq (Llama-3.3)</span>
                </>
              )}
            </button>

            {generationStep && (
              <p className="text-center text-xs text-indigo-600 dark:text-indigo-400 font-semibold animate-pulse">
                {generationStep}
              </p>
            )}

          </form>

        </div>

        {/* Right Column: AI Generated Story Display & Binding (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-b from-indigo-500/10 via-white dark:via-slate-900 to-white dark:to-slate-900 border border-indigo-200/60 dark:border-indigo-900/60 p-6 sm:p-8 shadow-apple space-y-5">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  AI Identity Story Output
                </span>
              </div>

              {generatedStory && (
                <button
                  onClick={toggleSpeech}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900 transition-colors"
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isSpeaking ? 'Pause' : 'Listen'}</span>
                </button>
              )}
            </div>

            {/* Story Text Box with High Legibility */}
            <div className="min-h-[280px] p-5 rounded-3xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-slate-800 dark:text-slate-100 text-sm sm:text-base leading-relaxed whitespace-pre-line font-medium font-sans">
              {isGenerating ? (
                <div className="h-64 flex flex-col items-center justify-center gap-3 text-slate-400">
                  <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                  <p className="text-xs font-semibold">Groq AI is tailoring a dignified memory story...</p>
                </div>
              ) : generatedStory ? (
                generatedStory
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-center p-6 text-slate-400">
                  <Sparkles className="w-10 h-10 text-indigo-400 mb-2 opacity-50" />
                  <p className="text-xs font-semibold">
                    Fill in the details on the left and click "Generate AI Life Story" to create a personalized narrative for {formData.name}.
                  </p>
                </div>
              )}
            </div>

            {/* Action Buttons: Auto-Saved Status & Preview */}
            {generatedStory && (
              <div className="space-y-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center justify-between gap-2 shadow-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Auto-Saved to {formData.name}'s profile!</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIdentityModalOpen(true)}
                    className="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold flex items-center gap-1 shadow-sm transition-all"
                  >
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    <span>Test "Who Am I?"</span>
                  </button>
                </div>
              </div>
            )}

            {/* Clinical Guardrails badge */}
            <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-800/40 text-[11px] text-slate-500 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                <span>Clinical Memory-Loss Guardrails</span>
              </div>
              <p className="text-[10px] leading-relaxed">
                Groq AI is strictly instructed to speak in the gentle second person, avoid words like "Alzheimer's", "dementia", or "memory loss", and ground the patient in emotional safety and family pride.
              </p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
