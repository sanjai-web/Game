import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { dataService } from '../../services/dataService';
import Logo from '../Logo';
import ThreeDNeuralCanvas from '../UI/ThreeDNeuralCanvas';
import { 
  Sparkles, 
  User, 
  Lock, 
  ArrowRight, 
  ShieldCheck, 
  HeartHandshake, 
  Brain, 
  CheckCircle,
  HelpCircle,
  Activity,
  Heart
} from 'lucide-react';

export default function AuthPortalPage() {
  const { setCurrentUser, setPatientProfile, setActiveTab, speak } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('patient');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const cleanUser = username.trim();
      if (!cleanUser) {
        setErrorMsg('Please enter your username or name.');
        setLoading(false);
        return;
      }

      let account;
      if (isSignUp) {
        account = dataService.registerAccount(cleanUser, password, name || cleanUser, role);
      } else {
        const res = dataService.loginAccount(cleanUser, password);
        account = res.account;
      }

      if (account) {
        const sessionUser = {
          uid: account.profile.id,
          username: account.username,
          email: account.email,
          displayName: account.displayName,
          role: account.role || role
        };

        setCurrentUser(sessionUser);
        const updatedProfile = dataService.getPatientProfile();
        setPatientProfile(updatedProfile);

        if (sessionUser.role === 'caregiver') {
          setActiveTab('caregiver-dashboard');
        } else {
          setActiveTab('patient-home');
        }

        speak(`Welcome to MindBloom, ${sessionUser.displayName}.`);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Login failed. Please check credentials or select a quick demo account.');
    } finally {
      setLoading(false);
    }
  };

  const handleInstantDemoLogin = (targetAccountKey) => {
    setErrorMsg('');
    setLoading(true);

    setTimeout(() => {
      const res = dataService.loginAccount(targetAccountKey, '');
      if (res && res.account) {
        const acc = res.account;
        const sessionUser = {
          uid: acc.profile.id,
          username: acc.username,
          email: acc.email,
          displayName: acc.displayName,
          role: acc.role
        };
        setCurrentUser(sessionUser);
        setPatientProfile(dataService.getPatientProfile());

        if (acc.role === 'caregiver') {
          setActiveTab('caregiver-dashboard');
        } else {
          setActiveTab('patient-home');
        }

        speak(`Welcome back, ${acc.displayName}.`);
      }
      setLoading(false);
    }, 200);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white overflow-hidden">
      
      {/* Ambient 3D Glowing Elements */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Column: Branding, 3D WebGL Neural Globe & Dementia Features */}
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-indigo-300 text-xs font-bold shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>AI Dementia & Alzheimer's Cognitive Platform</span>
          </div>

          <div className="flex flex-col lg:flex-row items-center gap-6">
            <div className="shrink-0 flex flex-col items-center">
              <ThreeDNeuralCanvas className="w-40 h-40 sm:w-48 sm:h-48" />
              <span className="text-[10px] uppercase tracking-widest text-indigo-300/80 font-bold -mt-2">
                3D Neural Synapse
              </span>
            </div>

            <div>
              <div className="flex justify-center lg:justify-start mb-2">
                <Logo size="medium" />
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
                Cognitive Care & <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                  Memory Re-Orientation
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-lg leading-relaxed">
                Personalized cognitive training, clinical reminiscence, and Groq AI identity narratives engineered for dementia patients.
              </p>
            </div>
          </div>

          {/* Caregiver Zero-Password Reassurance Callout */}
          <div className="p-4 sm:p-5 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl space-y-2">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs uppercase tracking-wider">
              <HeartHandshake className="w-4 h-4 text-emerald-400" />
              <span>One-Time Caregiver Device Login</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Patients with memory loss cannot remember passwords. A family caregiver logs in once on this device, and MindBloom securely preserves the patient's individual portal so they can play games and access their AI story anytime without frustrating login hurdles.
            </p>
          </div>

          {/* Quick 1-Click Instant Demo Login Access */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 justify-center lg:justify-start">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>1-Click Test Access (Select Any User)</span>
            </span>

            <div className="flex flex-wrap gap-2.5 justify-center lg:justify-start">
              <button
                type="button"
                onClick={() => handleInstantDemoLogin('ashok')}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-indigo-600/80 hover:bg-indigo-600 border border-indigo-400/40 text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all"
              >
                <div className="w-6 h-6 rounded-full bg-indigo-400 text-slate-900 flex items-center justify-center font-bold text-[11px]">
                  A
                </div>
                <span>Login as Ashok (Senior Patient)</span>
              </button>

              <button
                type="button"
                onClick={() => handleInstantDemoLogin('eleanor')}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold shadow-sm hover:scale-105 active:scale-95 transition-all text-slate-200"
              >
                <div className="w-6 h-6 rounded-full bg-violet-400 text-slate-900 flex items-center justify-center font-bold text-[11px]">
                  E
                </div>
                <span>Eleanor Vance</span>
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Apple-style Dedicated Login Portal Card */}
        <div className="lg:col-span-5">
          <div className="relative rounded-[2.5rem] bg-white/10 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/20 p-7 sm:p-9 shadow-2xl space-y-6">
            
            {/* Tab Switcher: Sign In vs Create Account */}
            <div className="flex p-1 rounded-full bg-black/20 border border-white/10 text-xs font-semibold">
              <button
                type="button"
                onClick={() => { setIsSignUp(false); setErrorMsg(''); }}
                className={`flex-1 py-2 rounded-full transition-all ${
                  !isSignUp
                    ? 'bg-white text-slate-900 shadow-md font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setIsSignUp(true); setErrorMsg(''); }}
                className={`flex-1 py-2 rounded-full transition-all ${
                  isSignUp
                    ? 'bg-white text-slate-900 shadow-md font-bold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white">
                {isSignUp ? 'Create Dedicated Portal' : 'Access Your Portal'}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                {isSignUp 
                  ? 'Each account receives an isolated profile with personalized AI stories and games.' 
                  : 'Enter your username or email to open your individualized portal.'}
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              
              {isSignUp && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Patient or Caregiver Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ashok Kumar"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 text-xs outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white/15 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Username or Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. ashok or ashok@mindbloom.care"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 text-xs outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white/15 transition-all"
                  />
                </div>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Tip: Enter <strong className="text-indigo-300">ashok</strong> to immediately open Ashok's personalized portal.
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (e.g. ashok or any password)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 text-xs outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white/15 transition-all"
                  />
                </div>
              </div>

              {isSignUp && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Select Account Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('patient')}
                      className={`p-2.5 rounded-2xl border text-xs font-bold text-left transition-all flex items-center gap-2 ${
                        role === 'patient'
                          ? 'bg-indigo-600/90 border-indigo-400 text-white'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>Senior Patient</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('caregiver')}
                      className={`p-2.5 rounded-2xl border text-xs font-bold text-left transition-all flex items-center gap-2 ${
                        role === 'caregiver'
                          ? 'bg-indigo-600/90 border-indigo-400 text-white'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <Activity className="w-4 h-4 text-emerald-300" />
                      <span>Family Caregiver</span>
                    </button>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>{loading ? 'Authenticating...' : isSignUp ? 'Create & Open Portal' : 'Sign In to My Portal'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-2 text-center text-[11px] text-slate-400 flex items-center justify-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Session stored securely on this device</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
