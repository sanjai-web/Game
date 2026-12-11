import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { dataService } from '../services/dataService';
import Logo from './Logo';
import { 
  Volume2, 
  VolumeX, 
  Eye, 
  Heart, 
  Activity, 
  Sparkles, 
  ChevronDown, 
  Sun, 
  Moon, 
  LogOut, 
  Type, 
  LayoutDashboard, 
  Gamepad2, 
  Image as ImageIcon, 
  Sparkle, 
  UserCheck,
  Mic
} from 'lucide-react';

export default function Navbar() {
  const {
    currentUser,
    setCurrentUser,
    switchRole,
    fontScale,
    setFontScale,
    highContrast,
    setHighContrast,
    voiceEnabled,
    setVoiceEnabled,
    setCalmModalOpen,
    activeTab,
    setActiveTab,
    speak
  } = useApp();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!currentUser) return null;

  const toggleDarkMode = () => {
    const root = document.documentElement;
    if (root.classList.contains('dark')) {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
  };

  const cycleFontSize = () => {
    if (fontScale === 'normal') {
      setFontScale('large');
      speak("Font size increased.");
    } else if (fontScale === 'large') {
      setFontScale('xlarge');
      speak("Font size extra large.");
    } else {
      setFontScale('normal');
      speak("Font size normal.");
    }
  };

  const handleLogout = () => {
    dataService.logout();
    setCurrentUser(null);
    setProfileDropdownOpen(false);
    speak("Signed out. Returning to the main login portal.");
  };

  const isCaregiver = currentUser.role === 'caregiver';

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 dark:bg-[#070b14]/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Left Section: Brand Logo & Main Nav Tabs */}
        <div className="flex items-center gap-6 shrink-0">
          <button 
            onClick={() => {
              setActiveTab(isCaregiver ? 'caregiver-dashboard' : 'patient-home');
              speak("Returning to dashboard.");
            }}
            className="hover:opacity-90 transition-opacity focus:outline-none flex items-center"
          >
            <Logo size="small" showTagline={false} />
          </button>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab(isCaregiver ? 'caregiver-dashboard' : 'patient-home')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'patient-home' || activeTab === 'caregiver-dashboard'
                  ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('ai-assistant');
                speak("Opening Voice Assistant.");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                activeTab === 'ai-assistant'
                  ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-sm'
                  : 'bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200/60 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-indigo-500" />
              <span>Assistance</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('story-creator');
                speak("Opening AI Life Story Studio.");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'story-creator'
                  ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Story Studio</span>
            </button>

            <button
              onClick={() => setActiveTab('game-hub')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab.startsWith('game-')
                  ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Brain Games</span>
            </button>

            <button
              onClick={() => setActiveTab('memory-vault')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'memory-vault'
                  ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Memories</span>
            </button>
          </nav>
        </div>

        {/* Center: Sleek, Non-Wrapping Segmented Role Toggle */}
        <div className="hidden lg:flex items-center p-1 rounded-full bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 text-xs font-semibold shrink-0">
          <button
            onClick={() => switchRole('patient')}
            className={`flex items-center gap-1.5 px-3.5 py-1 rounded-full whitespace-nowrap transition-all ${
              currentUser.role === 'patient'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {currentUser.role === 'patient' && (
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            )}
            <Sparkles className="w-3 h-3 text-indigo-500" />
            <span>Senior Patient</span>
          </button>

          <button
            onClick={() => switchRole('caregiver')}
            className={`flex items-center gap-1.5 px-3.5 py-1 rounded-full whitespace-nowrap transition-all ${
              currentUser.role === 'caregiver'
                ? 'bg-indigo-600 text-white shadow-sm font-bold'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {currentUser.role === 'caregiver' && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            )}
            <Activity className="w-3 h-3" />
            <span>Caregiver</span>
          </button>
        </div>

        {/* Right Section: Compact Utilities Cluster & Profile */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* Calm & Assist Action Pill */}
          <button
            onClick={() => {
              setCalmModalOpen(true);
              speak("Opening Zen Breathing and Assistance.");
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-900/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-all text-xs font-bold shadow-sm whitespace-nowrap"
          >
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500 animate-pulse" />
            <span>Calm & Assist</span>
          </button>

          {/* Accessibility Cluster Pill */}
          <div className="flex items-center bg-slate-100/80 dark:bg-slate-800/80 rounded-full p-0.5 border border-slate-200/70 dark:border-slate-700/70">
            {/* Dark / Light Mode */}
            <button
              onClick={toggleDarkMode}
              className="p-1.5 rounded-full text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-white dark:hover:bg-slate-700 transition-all"
              title="Toggle Light / Dark Mode"
            >
              <Sun className="w-3.5 h-3.5 hidden dark:block text-amber-400" />
              <Moon className="w-3.5 h-3.5 block dark:hidden text-indigo-500" />
            </button>

            {/* Voice Assistant Toggle */}
            <button
              onClick={() => {
                const next = !voiceEnabled;
                setVoiceEnabled(next);
                if (next) speak("Audio narration enabled.");
              }}
              className={`p-1.5 rounded-full transition-all ${
                voiceEnabled 
                  ? 'text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-700 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
              title="Toggle Voice Guidance"
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            {/* Text Scaler */}
            <button
              onClick={cycleFontSize}
              className="px-2 py-1 rounded-full text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 text-[11px] font-extrabold flex items-center transition-all"
              title={`Font Size: ${fontScale.toUpperCase()}`}
            >
              A<span className="text-[9px] font-semibold text-indigo-500 dark:text-indigo-400 ml-0.5">{fontScale === 'normal' ? '1' : fontScale === 'large' ? '2' : '3'}</span>
            </button>

            {/* High Contrast */}
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`p-1.5 rounded-full transition-all ${
                highContrast
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
              title="High Contrast Mode"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Account Profile Pill & Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 transition-all text-xs font-semibold shadow-sm"
            >
              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 text-white flex items-center justify-center font-bold text-[11px] shadow-sm shrink-0">
                {currentUser?.displayName ? currentUser.displayName.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="text-slate-800 dark:text-slate-200 font-bold whitespace-nowrap max-w-[90px] truncate">
                {currentUser?.displayName ? currentUser.displayName.split(' ')[0] : 'Account'}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Profile Dropdown Menu */}
            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xl p-2.5 z-50 animate-fade-in space-y-1">
                <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {currentUser.displayName}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">
                    {currentUser.email || `${currentUser.username || 'user'}@mindbloom.care`}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <UserCheck className="w-3 h-3 text-indigo-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {isCaregiver ? 'Family Caregiver' : 'Senior Patient'}
                    </span>
                  </div>
                </div>

                <div className="pt-1 space-y-0.5">
                  <button
                    onClick={() => {
                      switchRole(isCaregiver ? 'patient' : 'caregiver');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                  >
                    <span>Switch to {isCaregiver ? 'Patient View' : 'Caregiver Portal'}</span>
                    <span className="text-[10px] text-indigo-500 font-bold">⇄</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('story-creator');
                      setProfileDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>AI Life Story Studio</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out / Switch Account</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
}
