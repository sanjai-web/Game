import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { dataService } from '../../services/dataService';
import { isConfiguredFirebase, auth } from '../../firebase/config';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { X, Lock, Mail, User, ShieldCheck, Heart, Sparkles } from 'lucide-react';
import Logo from '../Logo';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, currentUser, setCurrentUser, switchRole, speak } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [role, setRole] = useState('caregiver');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  if (!authModalOpen) return null;

  const handleQuickLogin = (demoRole) => {
    if (demoRole === 'patient') {
      const res = dataService.loginAccount('ashok', '');
      const acc = res.account;
      const patientUser = {
        uid: acc.profile.id,
        email: acc.email,
        displayName: acc.displayName,
        role: 'patient'
      };
      setCurrentUser(patientUser);
      switchRole('patient');
    } else {
      const caregiverUser = {
        uid: 'demo-caregiver',
        email: 'dr.sarah@mindbloom.care',
        displayName: 'Dr. Sarah Vance (Caregiver)',
        role: 'caregiver'
      };
      setCurrentUser(caregiverUser);
      dataService.setCurrentUser(caregiverUser);
      switchRole('caregiver');
    }
    setAuthModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg('');

    try {
      let account;
      if (isSignUp) {
        account = dataService.registerAccount(name || email.split('@')[0], password, name, role);
      } else {
        const res = dataService.loginAccount(email, password);
        account = res.account;
      }

      if (account) {
        const userData = {
          uid: account.profile.id,
          email: account.email,
          displayName: account.displayName,
          role: account.role || role
        };
        setCurrentUser(userData);
        switchRole(role);
      }

      setAuthModalOpen(false);
      speak(`Welcome, ${name || 'User'}. You are signed in.`);
    } catch (err) {
      console.warn("Auth notice:", err);
      setStatusMsg('Unable to complete authentication. Please try a demo account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-[2.5rem] p-7 border border-slate-200/80 dark:border-slate-800 shadow-2xl overflow-hidden">
        
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <Logo size="small" showTagline={false} />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isSignUp ? 'Create Account' : 'Sign In to MindBloom'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cognitive Care & Memory Platform
          </p>
        </div>

        {/* 1-Click Fast Pass */}
        <div className="mb-5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            <span>Instant Demo Profile</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('patient')}
              className="py-2 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-[11px] font-bold text-slate-800 dark:text-slate-200 transition-all"
            >
              Patient View
            </button>
            <button
              type="button"
              onClick={() => handleQuickLogin('caregiver')}
              className="py-2 px-3 rounded-xl bg-indigo-600 text-white text-[11px] font-bold hover:bg-indigo-700 transition-all shadow-sm"
            >
              Caregiver Portal
            </button>
          </div>
        </div>

        <div className="relative flex py-1 items-center mb-4">
          <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
          <span className="flex-shrink mx-2 text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
            Or With Email
          </span>
          <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {isSignUp && (
            <div>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {statusMsg && (
            <p className="text-[11px] text-rose-500 font-medium">{statusMsg}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs shadow-sm transition-all"
          >
            {loading ? 'Processing...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            {isSignUp ? 'Existing user? Sign In' : "New user? Create Account"}
          </button>
        </div>

      </div>
    </div>
  );
}
