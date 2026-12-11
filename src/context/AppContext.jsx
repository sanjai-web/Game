import React, { createContext, useContext, useState, useEffect } from 'react';
import { dataService } from '../services/dataService';
import { sound } from '../utils/soundEngine';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(dataService.getCurrentUser());
  const [patientProfile, setPatientProfile] = useState(dataService.getPatientProfile());
  const [activeTab, setActiveTab] = useState('patient-home');
  const [fontScale, setFontScale] = useState('normal'); // 'normal' | 'large' | 'xlarge'
  const [highContrast, setHighContrast] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [calmModalOpen, setCalmModalOpen] = useState(false);
  const [identityModalOpen, setIdentityModalOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);

  // Sync font scale with <html> class
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('font-normal', 'font-large', 'font-xlarge');
    root.classList.add(`font-${fontScale}`);
  }, [fontScale]);

  // Sync high contrast
  useEffect(() => {
    const root = document.documentElement;
    if (highContrast) {
      root.classList.add('dark', 'high-contrast');
    } else {
      root.classList.remove('dark', 'high-contrast');
    }
  }, [highContrast]);

  const switchRole = (role) => {
    // If currently patient and trying to access caregiver, require caregiver PIN prompt
    if (currentUser.role === 'patient' && role === 'caregiver') {
      setPinModalOpen(true);
      return;
    }

    executeRoleSwitch(role);
  };

  const executeRoleSwitch = (role) => {
    const updated = {
      ...currentUser,
      role: role,
      displayName: role === 'caregiver' ? 'Dr. Sarah Vance (Caregiver)' : patientProfile.name
    };
    setCurrentUser(updated);
    dataService.setCurrentUser(updated);

    if (role === 'caregiver') {
      setActiveTab('caregiver-dashboard');
      if (voiceEnabled) sound.speak("Switched to Caregiver Analytics and Health Monitoring Dashboard.");
    } else {
      setActiveTab('patient-home');
      if (voiceEnabled) sound.speak(`Welcome back, ${patientProfile.preferredName || patientProfile.name}. Have a wonderful day.`);
    }
  };

  const speak = (text) => {
    if (voiceEnabled) {
      sound.speak(text);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        patientProfile,
        setPatientProfile,
        activeTab,
        setActiveTab,
        fontScale,
        setFontScale,
        highContrast,
        setHighContrast,
        voiceEnabled,
        setVoiceEnabled,
        authModalOpen,
        setAuthModalOpen,
        calmModalOpen,
        setCalmModalOpen,
        identityModalOpen,
        setIdentityModalOpen,
        pinModalOpen,
        setPinModalOpen,
        switchRole,
        executeRoleSwitch,
        speak
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
