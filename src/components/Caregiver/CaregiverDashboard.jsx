import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { dataService } from '../../services/dataService';
import { sound } from '../../utils/soundEngine';
import { 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { 
  Activity, 
  Brain, 
  Clock, 
  ShieldCheck, 
  Calendar, 
  CheckCircle2, 
  Download, 
  Phone, 
  Sparkles, 
  ArrowUpRight, 
  TrendingUp, 
  AlertTriangle, 
  UserCheck, 
  KeyRound, 
  Save, 
  BookOpen, 
  Lock, 
  Check, 
  Upload, 
  Image as ImageIcon, 
  Trash2, 
  Play, 
  Pause, 
  Volume2, 
  Plus, 
  Heart, 
  Camera, 
  X 
} from 'lucide-react';
import { AnimatedActivityRings } from '../UI/AnimatedIllustrations';

export default function CaregiverDashboard() {
  const { patientProfile, setPatientProfile, speak } = useApp();
  const [gameHistory] = useState(dataService.getGameResults());
  const [routines] = useState(dataService.getRoutines());
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  
  // Caregiver AI Life Story & Device Lock State
  const [bio, setBio] = useState(patientProfile.biography || {
    birthPlace: 'Oakridge, Oregon',
    formerCareer: 'Beloved High School Music & Piano Teacher for 34 years',
    spouse: 'Thomas Vance (loving husband of 48 years)',
    homeLocation: 'In your cozy garden bedroom on Maple Street',
    favoriteThings: 'Earl Grey tea with wildflower honey, Chopin piano nocturnes, and growing yellow roses',
    reassuranceNote: 'You are completely safe, cherished, and protected. Your daughter Sarah lives 10 minutes away and visits every Sunday.'
  });
  const [caregiverPin, setCaregiverPinState] = useState(dataService.getCaregiverPin());
  const [isDevicePaired, setIsDevicePairedState] = useState(dataService.isDevicePaired());
  const [bioSaveNotice, setBioSaveNotice] = useState(false);

  // Memories & Reminiscence Manager State
  const [memories, setMemories] = useState(dataService.getMemories());
  const [isAddingMemory, setIsAddingMemory] = useState(false);
  const [memName, setMemName] = useState('');
  const [memRelation, setMemRelation] = useState('');
  const [memPhoto, setMemPhoto] = useState('');
  const [memPhotoPreview, setMemPhotoPreview] = useState('');
  const [memDesc, setMemDesc] = useState('');
  const [memVoicePrompt, setMemVoicePrompt] = useState('');
  const [playingMemId, setPlayingMemId] = useState(null);
  const [memSaveNotice, setMemSaveNotice] = useState(false);
  const fileInputRef = useRef(null);

  const samplePresets = [
    { label: 'Loving Wife', url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400' },
    { label: 'Devoted Son', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400' },
    { label: 'Granddaughter', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400' },
    { label: 'Daughter', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400' },
    { label: 'Family Garden', url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&q=80&w=400' }
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (typeof dataUrl === 'string') {
        setMemPhoto(dataUrl);
        setMemPhotoPreview(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAutoGeneratePrompt = () => {
    if (!memName.trim()) return;
    const rel = memRelation.trim() || 'loved one';
    const autoPrompt = `Hello ${patientProfile.name}, this is ${memName.trim()}, your ${rel}. You are deeply loved, safe, and always protected.`;
    setMemVoicePrompt(autoPrompt);
    speak(autoPrompt);
  };

  const handleCreateMemory = async (e) => {
    e.preventDefault();
    if (!memName.trim() || !memRelation.trim()) return;

    const finalPhoto = memPhoto || memPhotoPreview || samplePresets[0].url;
    const finalDesc = memDesc.trim() || `${memName.trim()} is your beloved ${memRelation.trim()}. Always caring for you.`;
    const finalVoice = memVoicePrompt.trim() || `This is ${memName.trim()}, your ${memRelation.trim()}. You are completely safe and loved.`;

    const newMem = await dataService.addMemory({
      name: memName.trim(),
      relation: memRelation.trim(),
      photo: finalPhoto,
      description: finalDesc,
      voicePrompt: finalVoice
    });

    setMemories(dataService.getMemories());
    sound.playSuccess();
    speak(`Added ${memName} to ${patientProfile.name}'s memory album.`);

    // Reset Form
    setMemName('');
    setMemRelation('');
    setMemPhoto('');
    setMemPhotoPreview('');
    setMemDesc('');
    setMemVoicePrompt('');
    setIsAddingMemory(false);
    setMemSaveNotice(true);
    setTimeout(() => setMemSaveNotice(false), 3500);
  };

  const handleDeleteMemory = (id, name) => {
    if (window.confirm(`Are you sure you want to remove ${name} from ${patientProfile.name}'s memory album?`)) {
      const updated = dataService.deleteMemory(id);
      setMemories(updated);
      speak(`Removed ${name} from memory album.`);
    }
  };

  const handleTestAudio = (mem) => {
    if (playingMemId === mem.id) {
      window.speechSynthesis?.cancel();
      setPlayingMemId(null);
      return;
    }
    setPlayingMemId(mem.id);
    const audioText = mem.voicePrompt || `${mem.name} is your ${mem.relation}. ${mem.description}`;
    speak(audioText);
    setTimeout(() => setPlayingMemId(null), 5000);
  };

  const handleSaveBio = (e) => {
    e.preventDefault();
    const updated = dataService.updateBiography(bio);
    dataService.setCaregiverPin(caregiverPin);
    dataService.setDevicePaired(isDevicePaired);
    setPatientProfile(updated);
    setBioSaveNotice(true);
    speak("Patient life story and device lock settings saved successfully.");
    setTimeout(() => setBioSaveNotice(false), 3000);
  };

  const totalGames = gameHistory.length;
  const recentGames = gameHistory.slice(-5);
  const avgAccuracy = Math.round(gameHistory.reduce((acc, g) => acc + (g.accuracy || 85), 0) / (totalGames || 1));
  const avgResponseTime = +(gameHistory.reduce((acc, g) => acc + (g.responseTime || 3.5), 0) / (totalGames || 1)).toFixed(1);
  const completedRoutines = routines.filter(r => r.completed).length;

  const handleExportReport = () => {
    setDownloadSuccess(true);
    speak("Downloading clinical assessment data.");
    
    const reportData = {
      patient: patientProfile,
      assessmentDate: new Date().toISOString(),
      summary: {
        cognitiveWellnessIndex: 89,
        avgAccuracy: `${avgAccuracy}%`,
        avgResponseTime: `${avgResponseTime}s`,
        gamesCompletedTotal: totalGames,
        medicationAdherenceRate: `${Math.round((completedRoutines / routines.length) * 100)}%`
      },
      history: gameHistory
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MindBloom_Clinical_Report_${patientProfile.name.replace(/\s+/g, '_')}_${Date.now()}.json`;
    a.click();

    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in bg-mesh">
      
      {/* Patient Banner */}
      <div className="relative overflow-hidden bg-white dark:bg-slate-900 rounded-[2.5rem] p-7 sm:p-9 border border-slate-200/80 dark:border-slate-800 shadow-apple flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex items-center gap-5 sm:gap-6">
          <img
            src={patientProfile.avatar}
            alt={patientProfile.name}
            className="w-20 h-20 sm:w-22 sm:h-22 rounded-full object-cover ring-4 ring-indigo-50 dark:ring-slate-800 shadow-md"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {patientProfile.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200/60 dark:border-slate-700">
                Age {patientProfile.age}
              </span>
            </div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Clinical Stage: {patientProfile.stage}</span>
            </p>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5" />
              <span>Primary Contact: {patientProfile.caregiverName} ({patientProfile.caregiverPhone})</span>
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button
            onClick={handleExportReport}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-xs shadow-sm transition-all ${
              downloadSuccess
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>{downloadSuccess ? 'Assessment Exported' : 'Export Clinical Summary'}</span>
          </button>
        </div>

      </div>

      {/* Apple Health Style KPI Grid with Activity Rings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1 with Activity Rings */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.2rem] p-6 border border-slate-200/80 dark:border-slate-800 shadow-apple flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Cognitive Stability</span>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">89 / 100</div>
            <div className="mt-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Optimal range</span>
            </div>
          </div>
          <div className="shrink-0">
            <AnimatedActivityRings cognitive={89} routine={75} calm={100} size={76} />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.2rem] p-6 border border-slate-200/80 dark:border-slate-800 shadow-apple flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Accuracy Avg</span>
            <div className="w-8 h-8 rounded-full bg-purple-50 dark:bg-slate-800 text-purple-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{avgAccuracy}%</div>
            <div className="mt-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Stable recognition</span>
            </div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.2rem] p-6 border border-slate-200/80 dark:border-slate-800 shadow-apple flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Response Latency</span>
            <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-slate-800 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{avgResponseTime}s</div>
            <div className="mt-2 text-xs font-bold text-slate-500">
              Target baseline: &lt; 4.5s
            </div>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.2rem] p-6 border border-slate-200/80 dark:border-slate-800 shadow-apple flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Daily Adherence</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-slate-800 text-emerald-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-slate-900 dark:text-white">{completedRoutines}/{routines.length}</div>
            <div className="mt-2 text-xs font-bold text-emerald-600">
              Routine on schedule
            </div>
          </div>
        </div>

      </div>

      {/* Clinical Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Accuracy Trajectory */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Accuracy Trajectory (14 Sessions)
              </h3>
              <p className="text-xs text-slate-500">Longitudinal cognitive precision tracking</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200/60">
              Stable +3%
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={gameHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAcc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stop-color="#6366f1" stop-opacity={0.3}/>
                    <stop offset="95%" stop-color="#6366f1" stop-opacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                <YAxis domain={[60, 100]} stroke="#94a3b8" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(val) => [`${val}%`, 'Accuracy']}
                />
                <Area type="monotone" dataKey="accuracy" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAcc)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Response Speed */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Response Speed & Processing Latency
              </h3>
              <p className="text-xs text-slate-500">Latency in seconds per decision</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200/60">
              Low Fatigue
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={gameHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                <YAxis domain={[1, 6]} stroke="#94a3b8" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(val) => [`${val}s`, 'Speed']}
                />
                <ReferenceLine y={4.5} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Fatigue Threshold', fill: '#f59e0b', fontSize: 10 }} />
                <Line type="monotone" dataKey="responseTime" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* AI Difficulty Insight */}
      <div className="bg-slate-900 text-white rounded-[2.5rem] p-7 sm:p-8 shadow-apple border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Dynamic Calibration Engine</span>
            </div>
            <h3 className="text-xl font-bold">
              Current Difficulty Tier: <span className="text-indigo-300">Adaptive Standard</span>
            </h3>
            <p className="text-slate-400 text-xs max-w-2xl leading-relaxed">
              Based on Eleanor’s sustained 92% accuracy across the last 4 days, cognitive stimulation algorithms maintain comfortable neuroplastic engagement without cognitive exhaustion.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 text-center shrink-0">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Status</span>
            <p className="text-sm font-bold text-white mt-0.5">Pacing Stable</p>
          </div>
        </div>
      </div>

      {/* AI Patient Life Story Knowledge Base & Device Lock Manager */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-7 sm:p-9 border border-slate-200/80 dark:border-slate-800 shadow-apple space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold uppercase tracking-wider border border-indigo-200/60 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                <span>Groq AI Companion & Device Security</span>
              </span>
            </div>
            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
              Patient Life Story & One-Time Device Lock
            </h3>
            <p className="text-xs text-slate-500">
              Personalize Eleanor's AI biographer and manage persistent password-free patient access on this tablet.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {bioSaveNotice && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 animate-fade-in">
                <CheckCircle2 className="w-4 h-4" /> Saved Successfully!
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSaveBio} className="space-y-5">
          
          {/* Device Pairing Lock Card */}
          <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-slate-800/60 border border-indigo-100 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-bold text-sm text-indigo-950 dark:text-indigo-200">
                <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Persistent Patient Mode (Zero-Password Access)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl">
                When enabled, Eleanor will never see a login screen on this device. The app opens directly to her safe home screen.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Caregiver PIN:
              </label>
              <input
                type="text"
                maxLength="4"
                value={caregiverPin}
                onChange={(e) => setCaregiverPinState(e.target.value)}
                placeholder="1234"
                className="w-20 px-3 py-1.5 text-center font-bold text-sm rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* AI Biography Storytelling Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Former Career / Calling (AI talks about this proudly)
              </label>
              <input
                type="text"
                value={bio.formerCareer || ''}
                onChange={(e) => setBio({ ...bio, formerCareer: e.target.value })}
                placeholder="e.g. High School Music & Piano Teacher for 34 years"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Childhood Hometown & Roots
              </label>
              <input
                type="text"
                value={bio.birthPlace || ''}
                onChange={(e) => setBio({ ...bio, birthPlace: e.target.value })}
                placeholder="e.g. Oakridge, Oregon"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Spouse & Marriage Milestone
              </label>
              <input
                type="text"
                value={bio.spouse || ''}
                onChange={(e) => setBio({ ...bio, spouse: e.target.value })}
                placeholder="e.g. Thomas Vance, married for 48 wonderful years"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Current Home Sanctuary (Assures them they are safe)
              </label>
              <input
                type="text"
                value={bio.homeLocation || ''}
                onChange={(e) => setBio({ ...bio, homeLocation: e.target.value })}
                placeholder="e.g. In your sunny garden bedroom on Maple Street"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Favorite Pleasures & Sensory Comforts
              </label>
              <input
                type="text"
                value={bio.favoriteThings || ''}
                onChange={(e) => setBio({ ...bio, favoriteThings: e.target.value })}
                placeholder="e.g. Earl Grey tea with honey, playing piano, and cinnamon cookies"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Daily Reassurance Message (AI speaks this when patient asks "Am I safe?")
              </label>
              <textarea
                rows="2"
                value={bio.reassuranceNote || ''}
                onChange={(e) => setBio({ ...bio, reassuranceNote: e.target.value })}
                placeholder="e.g. You are completely safe, cherished, and protected. Your daughter Sarah lives 10 minutes away and visits every Sunday."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Update AI Life Story & Device Settings</span>
            </button>
          </div>

        </form>
      </div>

      {/* Family Memories & Reminiscence Photo Studio */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-7 sm:p-9 border border-slate-200/80 dark:border-slate-800 shadow-apple space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <Heart className="w-5 h-5 fill-rose-500" />
              </div>
              <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Family Memories & Reminiscence Studio
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Upload photographs of loved ones and attach warm spoken voice prompts. Everything added here instantly appears in {patientProfile.name}'s Family Album with audio playback.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAddingMemory(!isAddingMemory)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{isAddingMemory ? 'Close Add Form' : 'Add Family Photo & Voice'}</span>
            </button>
          </div>
        </div>

        {/* Success Banner */}
        {memSaveNotice && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Family photo and voice narration saved! Immediately visible in {patientProfile.name}'s Memory Album.</span>
          </div>
        )}

        {/* Add Memory Form */}
        {isAddingMemory && (
          <form onSubmit={handleCreateMemory} className="p-6 rounded-3xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Camera className="w-4 h-4 text-rose-500" />
                <span>Upload New Family Photo & Audio Narration</span>
              </h4>
              <button 
                type="button" 
                onClick={() => setIsAddingMemory(false)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Photo Selection / Upload */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* Photo Preview & File Input */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Family Photograph
                </label>
                
                <div className="relative w-full h-44 rounded-2xl overflow-hidden border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-3 text-center group">
                  {memPhotoPreview ? (
                    <>
                      <img 
                        src={memPhotoPreview} 
                        alt="Preview" 
                        className="w-full h-full object-cover rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={() => { setMemPhoto(''); setMemPhotoPreview(''); }}
                        className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 rounded-full text-white"
                        title="Remove photo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="space-y-2">
                      <div className="w-10 h-10 mx-auto rounded-full bg-rose-50 dark:bg-slate-800 text-rose-600 flex items-center justify-center">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        <span className="font-bold text-rose-600 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                          Click to upload from device
                        </span>
                        <p className="text-[10px] text-slate-400 mt-0.5">JPG, PNG or WEBP</p>
                      </div>
                    </div>
                  )}
                </div>

                <input 
                  type="file" 
                  ref={fileInputRef} 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                  className="hidden" 
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 py-2 px-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 flex items-center justify-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Local File</span>
                  </button>
                </div>

                {/* Quick Presets */}
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold block mb-1.5">Or choose a sample portrait:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {samplePresets.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setMemPhoto(preset.url);
                          setMemPhotoPreview(preset.url);
                        }}
                        className="px-2 py-1 rounded-lg text-[10px] font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Memory Details */}
              <div className="md:col-span-2 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Loved One's Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={memName}
                      onChange={(e) => setMemName(e.target.value)}
                      placeholder="e.g. Lakshmi"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Relationship *
                    </label>
                    <input
                      type="text"
                      required
                      value={memRelation}
                      onChange={(e) => setMemRelation(e.target.value)}
                      placeholder="e.g. Beloved Wife, Grandson"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Photo URL (Optional if uploading file above)
                  </label>
                  <input
                    type="url"
                    value={memPhoto}
                    onChange={(e) => {
                      setMemPhoto(e.target.value);
                      setMemPhotoPreview(e.target.value);
                    }}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Memory Description / Story (Written on the Album Card)
                  </label>
                  <textarea
                    rows="2"
                    value={memDesc}
                    onChange={(e) => setMemDesc(e.target.value)}
                    placeholder="e.g. Lakshmi is your loving wife of 45 wonderful years. She loves making your morning filter coffee."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                      Spoken Audio Voice Prompt (Read aloud to patient)
                    </label>
                    <button
                      type="button"
                      onClick={handleAutoGeneratePrompt}
                      className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Auto-Generate Prompt</span>
                    </button>
                  </div>
                  <textarea
                    rows="2"
                    value={memVoicePrompt}
                    onChange={(e) => setMemVoicePrompt(e.target.value)}
                    placeholder="e.g. This is Lakshmi, your beloved wife. You are safe, loved, and always protected."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (memVoicePrompt || memDesc) {
                        speak(memVoicePrompt || memDesc);
                      } else {
                        speak(`This is ${memName || 'your loved one'}, your ${memRelation || 'family member'}.`);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-2"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>Test Voice Narration</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingMemory(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save to Patient's Memory Album</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </form>
        )}

        {/* Existing Memories Gallery */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Patient Memories ({memories.length})
            </h4>
            <span className="text-[11px] text-slate-400">
              Tap audio button to hear what the patient will hear
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {memories.map((mem) => {
              const isPlaying = playingMemId === mem.id;
              return (
                <div
                  key={mem.id}
                  className={`bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 border transition-all ${
                    isPlaying 
                      ? 'border-rose-500 ring-2 ring-rose-500/20 shadow-md' 
                      : 'border-slate-200/70 dark:border-slate-700'
                  }`}
                >
                  <div className="flex gap-3.5">
                    <img
                      src={mem.photo}
                      alt={mem.name}
                      className="w-20 h-20 rounded-xl object-cover ring-2 ring-white dark:ring-slate-700 shadow-sm shrink-0"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 text-[10px] font-bold truncate">
                          {mem.relation}
                        </span>
                        
                        <button
                          onClick={() => handleDeleteMemory(mem.id, mem.name)}
                          className="text-slate-400 hover:text-red-500 p-1 transition-colors"
                          title="Remove memory"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h5 className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
                        {mem.name}
                      </h5>

                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {mem.description}
                      </p>
                    </div>
                  </div>

                  {/* Audio Bar */}
                  <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                    <button
                      onClick={() => handleTestAudio(mem)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        isPlaying
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 border border-slate-200 dark:border-slate-600'
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3 h-3" />
                          <span>Playing Audio...</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 fill-rose-600 dark:fill-rose-400 text-rose-600 dark:text-rose-400" />
                          <span>Listen Audio Narration</span>
                        </>
                      )}
                    </button>

                    <span className="text-[10px] text-slate-400 font-medium">
                      Voice ready
                    </span>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Session Audit Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-apple space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Recent Exercise Audit Log
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase font-semibold">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Exercise</th>
                <th className="py-3 px-4">Pace</th>
                <th className="py-3 px-4">Accuracy</th>
                <th className="py-3 px-4">Latency</th>
                <th className="py-3 px-4">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentGames.reverse().map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-medium text-slate-600 dark:text-slate-300">{item.date}</td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{item.game}</td>
                  <td className="py-3 px-4 text-slate-500">{item.difficulty}</td>
                  <td className="py-3 px-4 font-bold text-emerald-600">{item.accuracy}%</td>
                  <td className="py-3 px-4 text-slate-500">{item.responseTime}s</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      Completed
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
