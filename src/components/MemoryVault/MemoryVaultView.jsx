import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { dataService } from '../../services/dataService';
import { 
  ArrowLeft, 
  Volume2, 
  Plus, 
  Heart, 
  X, 
  Play, 
  Pause, 
  Upload, 
  Camera, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export default function MemoryVaultView() {
  const { setActiveTab, speak, currentUser, patientProfile } = useApp();
  const [memories, setMemories] = useState(dataService.getMemories());
  const [activeMemory, setActiveMemory] = useState(null);
  const [playingId, setPlayingId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  
  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [newPhoto, setNewPhoto] = useState('');
  const [newPhotoPreview, setNewPhotoPreview] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newVoicePrompt, setNewVoicePrompt] = useState('');
  const fileInputRef = useRef(null);

  const samplePresets = [
    { label: 'Beloved Wife', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400' },
    { label: 'Son & Caregiver', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400' },
    { label: 'Granddaughter', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400' },
    { label: 'Daughter', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400' }
  ];

  // Refresh memories from service on mount
  useEffect(() => {
    setMemories(dataService.getMemories());
  }, []);

  const handleCardClick = (mem) => {
    setActiveMemory(mem);
    sound.playCardFlip();
    handlePlayAudio(mem);
  };

  const handlePlayAudio = (mem, e) => {
    if (e) e.stopPropagation();

    if (playingId === mem.id) {
      window.speechSynthesis?.cancel();
      setPlayingId(null);
      return;
    }

    setPlayingId(mem.id);
    const audioText = mem.voicePrompt || `${mem.name} is your ${mem.relation}. ${mem.description}`;
    speak(audioText);

    setTimeout(() => {
      setPlayingId(null);
    }, 6000);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (typeof dataUrl === 'string') {
        setNewPhoto(dataUrl);
        setNewPhotoPreview(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAutoPrompt = () => {
    if (!newName.trim()) return;
    const rel = newRelation.trim() || 'family member';
    const auto = `Hello ${patientProfile.name || 'there'}, this is ${newName.trim()}, your ${rel}. You are deeply loved and safe.`;
    setNewVoicePrompt(auto);
    speak(auto);
  };

  const handleAddMemory = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newRelation.trim()) return;

    const finalPhoto = newPhoto || newPhotoPreview || samplePresets[0].url;
    const finalDesc = newDesc.trim() || `${newName.trim()} is your ${newRelation.trim()}. Always here for you.`;
    const finalVoice = newVoicePrompt.trim() || `This is ${newName.trim()}, your ${newRelation.trim()}. You are completely safe and loved.`;

    await dataService.addMemory({
      name: newName.trim(),
      relation: newRelation.trim(),
      photo: finalPhoto,
      description: finalDesc,
      voicePrompt: finalVoice
    });

    setMemories(dataService.getMemories());
    setIsAdding(false);
    setNewName('');
    setNewRelation('');
    setNewPhoto('');
    setNewPhotoPreview('');
    setNewDesc('');
    setNewVoicePrompt('');
    sound.playSuccess();
    speak(`Added ${newName} to your photo album with voice narration.`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
      
      {/* Sleek Apple-style Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 sm:p-7 rounded-[2rem] border border-slate-200/80 dark:border-slate-800 shadow-apple">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('patient-home')}
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <span>Family & Memory Album</span>
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            </h1>
            <p className="text-xs text-slate-500">
              Photographs and warm spoken voices of your loved ones
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => speak("Here are your family members. Touch any photo to hear their loving voice and story.")}
            className="px-3.5 py-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-200 transition-colors"
          >
            <Volume2 className="w-4 h-4 text-indigo-600" />
            <span>Guide Me</span>
          </button>

          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Family Memory</span>
          </button>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {memories.map((mem) => {
          const isPlaying = playingId === mem.id;
          return (
            <div
              key={mem.id}
              onClick={() => handleCardClick(mem)}
              className={`group cursor-pointer bg-white dark:bg-slate-900 rounded-[2.2rem] overflow-hidden border transition-all duration-300 hover:-translate-y-1 flex flex-col ${
                isPlaying 
                  ? 'border-indigo-500 ring-4 ring-indigo-500/20 shadow-xl' 
                  : 'border-slate-200/80 dark:border-slate-800 hover:border-indigo-400 shadow-apple hover:shadow-apple-hover'
              }`}
            >
              {/* Image */}
              <div className="relative h-64 overflow-hidden bg-slate-100">
                <img
                  src={mem.photo}
                  alt={mem.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white text-[11px] font-bold backdrop-blur-md border border-white/20 shadow-sm">
                  {mem.relation}
                </div>

                {isPlaying && (
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold shadow-md flex items-center gap-1 animate-pulse">
                    <Volume2 className="w-3 h-3" />
                    <span>Speaking...</span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {mem.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-3 leading-relaxed">
                    {mem.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <button
                    type="button"
                    onClick={(e) => handlePlayAudio(mem, e)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
                      isPlaying 
                        ? 'bg-indigo-600 text-white' 
                        : 'bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play story</span>
                      </>
                    )}
                  </button>

                  <span className="text-[10px] text-slate-400 font-normal">
                    Touch for full view
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Focus Modal */}
      {activeMemory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden text-center space-y-5">
            
            <button
              onClick={() => {
                window.speechSynthesis?.cancel();
                setActiveMemory(null);
                setPlayingId(null);
              }}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative w-48 h-48 mx-auto">
              <img
                src={activeMemory.photo}
                alt={activeMemory.name}
                className="w-full h-full rounded-full object-cover ring-4 ring-indigo-50 dark:ring-slate-800 shadow-xl"
              />
              {playingId === activeMemory.id && (
                <div className="absolute inset-0 rounded-full ring-4 ring-indigo-500 animate-ping opacity-25"></div>
              )}
            </div>

            <div>
              <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider">
                {activeMemory.relation}
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                {activeMemory.name}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
              "{activeMemory.description}"
            </p>

            <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-slate-800/60 border border-indigo-100 dark:border-slate-700 text-left space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Spoken Voice Message
              </span>
              <p className="text-xs text-slate-700 dark:text-slate-300 font-medium italic">
                "{activeMemory.voicePrompt || activeMemory.description}"
              </p>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => handlePlayAudio(activeMemory)}
                className={`py-3 px-6 rounded-full font-bold text-xs flex items-center gap-2 shadow-md transition-all ${
                  playingId === activeMemory.id
                    ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                <Volume2 className="w-4 h-4" />
                <span>{playingId === activeMemory.id ? 'Pause Voice' : 'Hear Voice Message Again'}</span>
              </button>
              
              <button
                onClick={() => {
                  window.speechSynthesis?.cancel();
                  setActiveMemory(null);
                  setPlayingId(null);
                }}
                className="py-3 px-5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Add Memory Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] p-7 border border-slate-200/80 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAdding(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <Camera className="w-5 h-5 text-indigo-600" />
              <span>Add Loved One's Memory</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Add a family portrait with an audio message
            </p>

            <form onSubmit={handleAddMemory} className="space-y-3.5">
              
              {/* Photo Input & Preview */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Photo
                </label>
                
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center">
                    {newPhotoPreview ? (
                      <img src={newPhotoPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="w-6 h-6 text-slate-400" />
                    )}
                  </div>

                  <div className="flex-1 space-y-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-1.5 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-bold hover:bg-indigo-100 flex items-center justify-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload from Device</span>
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      accept="image/*" 
                      onChange={handleFileUpload} 
                      className="hidden" 
                    />
                  </div>
                </div>

                <input
                  type="url"
                  value={newPhoto}
                  onChange={(e) => {
                    setNewPhoto(e.target.value);
                    setNewPhotoPreview(e.target.value);
                  }}
                  placeholder="Or paste photo URL..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                />

                {/* Sample Presets */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {samplePresets.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setNewPhoto(preset.url);
                        setNewPhotoPreview(preset.url);
                      }}
                      className="px-2 py-0.5 rounded-lg text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Lakshmi"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Relationship *
                </label>
                <input
                  type="text"
                  required
                  value={newRelation}
                  onChange={(e) => setNewRelation(e.target.value)}
                  placeholder="e.g. Beloved Wife, Grandson"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Memory Description
                </label>
                <textarea
                  rows="2"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="e.g. Lakshmi is your loving wife of 45 wonderful years. She loves brewing filter coffee."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                ></textarea>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Spoken Audio Message
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoPrompt}
                    className="text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Auto-Suggest</span>
                  </button>
                </div>
                <textarea
                  rows="2"
                  value={newVoicePrompt}
                  onChange={(e) => setNewVoicePrompt(e.target.value)}
                  placeholder="e.g. This is Lakshmi, your beloved wife. You are safe and deeply loved."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-colors"
              >
                Save Photo Memory with Audio
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
