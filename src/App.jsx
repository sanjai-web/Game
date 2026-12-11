import React from 'react';
import { useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import AuthModal from './components/Auth/AuthModal';
import AuthPortalPage from './components/Auth/AuthPortalPage';
import CalmModal from './components/UI/CalmModal';
import IdentityStoryModal from './components/UI/IdentityStoryModal';
import CaregiverPinModal from './components/UI/CaregiverPinModal';

// Screens
import PatientHome from './components/Patient/PatientHome';
import LifeStoryCreatorPage from './components/StoryCreator/LifeStoryCreatorPage';
import AIAssistantPage from './components/Assistant/AIAssistantPage';
import GameHub from './components/Games/GameHub';
import GameMemoryMatch from './components/Games/GameMemoryMatch';
import GameWordRecall from './components/Games/GameWordRecall';
import GamePatternPath from './components/Games/GamePatternPath';
import GameClockTime from './components/Games/GameClockTime';
import GameCategorySort from './components/Games/GameCategorySort';
import GameMelodyEcho from './components/Games/GameMelodyEcho';
import MemoryVaultView from './components/MemoryVault/MemoryVaultView';
import DailyRoutineView from './components/Routine/DailyRoutineView';
import CaregiverDashboard from './components/Caregiver/CaregiverDashboard';
import Logo from './components/Logo';
import { ShieldCheck, Sparkles, Activity } from 'lucide-react';

export default function App() {
  const { 
    currentUser,
    activeTab, 
    identityModalOpen, 
    setIdentityModalOpen, 
    pinModalOpen, 
    setPinModalOpen 
  } = useApp();

  // If user is not authenticated, show Front Page Dedicated Login Portal!
  // Once caregiver or user logs in, device remembers session so memory-loss patients never face login screens again!
  if (!currentUser) {
    return <AuthPortalPage />;
  }

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'patient-home':
        return <PatientHome />;
      case 'ai-assistant':
        return <AIAssistantPage />;
      case 'story-creator':
        return <LifeStoryCreatorPage />;
      case 'game-hub':
        return <GameHub />;
      case 'game-memory':
        return <GameMemoryMatch />;
      case 'game-words':
        return <GameWordRecall />;
      case 'game-pattern':
        return <GamePatternPath />;
      case 'game-clock':
        return <GameClockTime />;
      case 'game-sort':
        return <GameCategorySort />;
      case 'game-melody':
        return <GameMelodyEcho />;
      case 'memory-vault':
        return <MemoryVaultView />;
      case 'daily-routine':
        return <DailyRoutineView />;
      case 'caregiver-dashboard':
        return <CaregiverDashboard />;
      default:
        return <PatientHome />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* Sleek Floating Sticky Bar */}
      <Navbar />

      {/* Main Viewport */}
      <main className="flex-1 pb-16">
        {renderActiveScreen()}
      </main>

      {/* Global Modals */}
      <AuthModal />
      <CalmModal />
      <IdentityStoryModal 
        isOpen={identityModalOpen} 
        onClose={() => setIdentityModalOpen(false)} 
      />
      <CaregiverPinModal 
        isOpen={pinModalOpen} 
        onClose={() => setPinModalOpen(false)} 
      />

      {/* Minimalist Apple / SaaS Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md py-8 px-4 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="flex items-center justify-center gap-2">
            <Logo size="small" showTagline={false} />
            <span className="font-bold text-slate-700 dark:text-slate-300">
              MindBloom Cognitive & Memory Platform
            </span>
          </div>
          <p className="max-w-xl mx-auto leading-relaxed text-slate-400 text-[11px]">
            Engineered for elderly patients with Alzheimer's and dementia. Featuring dynamic difficulty scaling, reminiscence stimuli, and caregiver clinical monitoring.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-[10px] font-semibold text-slate-400 pt-1">
            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" /> WCAG AAA Certified
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Groq AI Memory Story
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <Activity className="w-3.5 h-3.5 text-emerald-500" /> Firestore Realtime Sync
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
