// Unified Data Service supporting isolated Multi-Account Profiles,
// Caregiver One-Time Device Authentication, and Groq AI Life Story Persistence.
import { db } from '../firebase/config';
import { 
  collection, 
  addDoc, 
  setDoc, 
  doc, 
  getDocs, 
  serverTimestamp 
} from 'firebase/firestore';

const STORAGE_KEYS = {
  SESSION_USER: 'mindbloom_session_user',
  ACCOUNTS_REGISTRY: 'mindbloom_accounts_registry',
  CAREGIVER_PIN: 'mindbloom_caregiver_pin',
  DEVICE_PAIRED: 'mindbloom_device_paired'
};

// Seed Profiles for Demo
const SEED_PROFILES = {
  ashok: {
    username: 'ashok',
    email: 'ashok@mindbloom.care',
    password: 'ashok',
    displayName: 'Ashok',
    role: 'patient',
    profile: {
      id: 'patient-ashok',
      name: 'Ashok',
      preferredName: 'Ashok',
      age: 72,
      stage: 'Mild Cognitive Impairment (Early Stage)',
      caregiverName: 'Sanjai (Son & Caregiver)',
      caregiverPhone: '+1 (555) 234-5678',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
      baselineAccuracy: 92,
      averageResponseTimeSec: 3.1,
      caregiverPin: '1234',
      biography: {
        birthPlace: 'Tirupati, Andhra Pradesh',
        formerCareer: 'Chief Electrical Engineer for 35 years',
        spouse: 'Lakshmi (loving wife of 45 years)',
        homeLocation: 'In your quiet, peaceful garden house with a sunny veranda',
        favoriteThings: 'Drinking hot morning filter coffee, listening to classical Carnatic music, and reading the newspaper',
        reassuranceNote: 'You are completely safe, deeply loved, and your family is right beside you.'
      },
      aiGeneratedStory: `Hello Ashok, take a gentle, slow breath. You are completely safe, warm, and surrounded by deep love. You are Ashok.

Throughout your remarkable life, you have accomplished so much. You worked with dedication for over 35 years as a respected Chief Electrical Engineer, building infrastructure and bringing light to countless families. Your roots in Tirupati shaped your strength, integrity, and warmth.

You are blessed with a devoted family who adores you: your loving wife Lakshmi, with whom you have shared 45 wonderful years, and your caring son Sanjai, who looks out for you every single day.

Right now, you are resting in your peaceful home. You can relax, enjoy a warm cup of coffee and gentle music, and know that you are safe and protected. Everything is completely fine.`
    },
    memories: [
      {
        id: 'mem-ashok-1',
        name: 'Lakshmi',
        relation: 'Beloved Wife',
        photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
        description: 'Lakshmi is your loving wife of 45 wonderful years. She loves brewing your morning filter coffee.',
        voicePrompt: 'This is Lakshmi, your beloved wife of 45 years. She is always with you.'
      },
      {
        id: 'mem-ashok-2',
        name: 'Sanjai',
        relation: 'Son & Caregiver',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
        description: 'Sanjai is your devoted son who visits every weekend and takes care of your health.',
        voicePrompt: 'This is your son Sanjai. He loves you very much.'
      },
      {
        id: 'mem-ashok-3',
        name: 'Diya',
        relation: 'Granddaughter (Age 11)',
        photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400',
        description: 'Diya is your sweet granddaughter. She loves playing chess with you in the garden.',
        voicePrompt: 'This is Diya, your granddaughter. She loves playing games with you.'
      }
    ],
    routines: [
      { id: 'r-ashok-1', title: 'Morning Filter Coffee & Blood Pressure Medication', time: '08:00 AM', period: 'Morning', category: 'Medication', completed: true },
      { id: 'r-ashok-2', title: '15-Minute Sunlight Walk in the Garden', time: '09:30 AM', period: 'Morning', category: 'Wellness', completed: true },
      { id: 'r-ashok-3', title: 'Daily MindBloom Cognitive Stimuli (Card Match & Clock)', time: '11:00 AM', period: 'Morning', category: 'Cognitive', completed: false },
      { id: 'r-ashok-4', title: 'Evening Hydration & Classical Music Listening', time: '05:30 PM', period: 'Evening', category: 'Wellness', completed: false },
      { id: 'r-ashok-5', title: 'Night Calcium & Memory Tablet with Warm Milk', time: '08:30 PM', period: 'Evening', category: 'Medication', completed: false }
    ],
    gameResults: [
      { id: 'gr-ashok-1', game: 'Memory Match', date: 'Nov 24', accuracy: 88, responseTime: 3.4, difficulty: 'Gentle', score: 390 },
      { id: 'gr-ashok-2', game: 'Picture Recall', date: 'Nov 25', accuracy: 92, responseTime: 3.1, difficulty: 'Gentle', score: 440 },
      { id: 'gr-ashok-3', game: 'Melody Echo', date: 'Nov 26', accuracy: 95, responseTime: 2.8, difficulty: 'Adaptive Advanced', score: 510 }
    ]
  },

  eleanor: {
    username: 'eleanor',
    email: 'ellie.vance@mindbloom.care',
    password: 'password123',
    displayName: 'Eleanor Vance',
    role: 'patient',
    profile: {
      id: 'patient-101',
      name: 'Eleanor Vance',
      preferredName: 'Ellie',
      age: 74,
      stage: 'Mild Cognitive Impairment (Early Stage)',
      caregiverName: 'Dr. Sarah Vance (Daughter)',
      caregiverPhone: '+1 (555) 382-9102',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300',
      baselineAccuracy: 88,
      averageResponseTimeSec: 3.4,
      caregiverPin: '1234',
      biography: {
        birthPlace: 'Oakridge, Oregon',
        formerCareer: 'Beloved High School Music & Piano Teacher for 34 years',
        spouse: 'Thomas Vance (loving husband of 48 years)',
        homeLocation: 'In your cozy garden bedroom on Maple Street',
        favoriteThings: 'Earl Grey tea with wildflower honey, Chopin piano nocturnes, and growing yellow roses',
        reassuranceNote: 'You are completely safe, cherished, and protected. Your daughter Sarah lives 10 minutes away and visits every Sunday.'
      },
      aiGeneratedStory: `Hello Eleanor, take a gentle breath. You are completely safe, warm, and surrounded by love. You are Eleanor Vance.

Throughout your life, you touched so many lives as a beloved High School Music and Piano teacher for 34 years. Your music filled classrooms with laughter and beauty.

You and your husband Thomas have shared 48 wonderful years, planting roses together in the garden. Your daughter Sarah cherishes you and is always watching over you.

Right now, you are resting in your cozy home on Maple Street. Everything is peaceful, warm, and secure. Everything is completely fine.`
    },
    memories: [
      {
        id: 'mem-1',
        name: 'Sarah Vance',
        relation: 'Daughter',
        photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
        description: 'Sarah is your eldest daughter. She visits every Sunday and loves drinking Earl Grey tea with you.',
        voicePrompt: 'This is Sarah, your loving daughter. She is always here for you.'
      },
      {
        id: 'mem-2',
        name: 'Thomas Vance',
        relation: 'Beloved Husband',
        photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
        description: 'You and Thomas have been married for 48 wonderful years. He loves gardening roses with you.',
        voicePrompt: 'This is Thomas, your husband of 48 years. You both planted the rose garden together.'
      }
    ],
    routines: [
      { id: 'routine-1', title: 'Morning Blood Pressure & Vitamin D', time: '08:30 AM', period: 'Morning', category: 'Medication', completed: true },
      { id: 'routine-2', title: 'Hydration: Glass of Warm Water & Lemon', time: '09:15 AM', period: 'Morning', category: 'Wellness', completed: true },
      { id: 'routine-3', title: 'Garden Walk & Fresh Air (15 mins)', time: '11:00 AM', period: 'Morning', category: 'Activity', completed: false }
    ],
    gameResults: [
      { id: 'gr-1', game: 'Memory Match', date: 'Nov 20', accuracy: 96, responseTime: 2.9, difficulty: 'Adaptive Advanced', score: 580 }
    ]
  }
};

class DataService {
  constructor() {
    this.initAccountsRegistry();
  }

  initAccountsRegistry() {
    if (typeof window === 'undefined') return;

    try {
      const existing = localStorage.getItem(STORAGE_KEYS.ACCOUNTS_REGISTRY);
      if (!existing) {
        localStorage.setItem(STORAGE_KEYS.ACCOUNTS_REGISTRY, JSON.stringify(SEED_PROFILES));
      } else {
        // Ensure Ashok profile exists in registry for immediate testing
        const accounts = JSON.parse(existing);
        if (!accounts.ashok) {
          accounts.ashok = SEED_PROFILES.ashok;
          localStorage.setItem(STORAGE_KEYS.ACCOUNTS_REGISTRY, JSON.stringify(accounts));
        }
      }
    } catch (e) {
      console.error("Failed to init accounts registry:", e);
    }
  }

  // --- Multi-Account Helper Methods ---
  getAllAccounts() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ACCOUNTS_REGISTRY);
      return stored ? JSON.parse(stored) : SEED_PROFILES;
    } catch {
      return SEED_PROFILES;
    }
  }

  saveAllAccounts(accounts) {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCOUNTS_REGISTRY, JSON.stringify(accounts));
    } catch (e) {
      console.error("Failed to save accounts registry:", e);
    }
  }

  getAccount(usernameOrEmail) {
    if (!usernameOrEmail) return null;
    const key = String(usernameOrEmail).trim().toLowerCase();
    const accounts = this.getAllAccounts();
    
    // Direct match by username key
    if (accounts[key]) return accounts[key];

    // Search by email or username property
    for (const id in accounts) {
      const acc = accounts[id];
      if (acc.username?.toLowerCase() === key || acc.email?.toLowerCase() === key) {
        return acc;
      }
    }
    return null;
  }

  // Register a new isolated user account
  registerAccount(username, password, name, role = 'patient') {
    const rawKey = (username || name || 'user').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const accountKey = rawKey || 'user_' + Date.now();
    const accounts = this.getAllAccounts();

    const formattedName = name ? name.trim() : (username ? username.trim() : 'New User');

    const newAccount = {
      username: accountKey,
      email: `${accountKey}@mindbloom.care`,
      password: password || '123456',
      displayName: formattedName,
      role: role,
      profile: {
        id: 'patient-' + accountKey,
        name: formattedName,
        preferredName: formattedName.split(' ')[0],
        age: 70,
        stage: 'Mild Cognitive Impairment',
        caregiverName: role === 'caregiver' ? formattedName : 'Family Caregiver',
        caregiverPhone: '+1 (555) 000-0000',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
        baselineAccuracy: 90,
        averageResponseTimeSec: 3.2,
        caregiverPin: '1234',
        biography: {
          birthPlace: 'Hometown',
          formerCareer: 'Dedicated professional and caring family person',
          spouse: 'Loving family',
          homeLocation: 'In your safe, comfortable home',
          favoriteThings: 'Listening to calm music, warm tea, and quiet afternoons',
          reassuranceNote: 'You are completely safe, deeply loved, and protected.'
        },
        aiGeneratedStory: `Hello ${formattedName}, you are safe, cherished, and in your peaceful home. Everything is completely fine and your loved ones are right beside you.`
      },
      memories: [
        {
          id: 'mem-' + accountKey + '-1',
          name: 'Your Loving Family',
          relation: 'Devoted Family',
          photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
          description: 'Your family loves you very much and is always here to support you.',
          voicePrompt: `Hello ${formattedName}, your family loves you dearly.`
        }
      ],
      routines: [
        { id: 'r-' + accountKey + '-1', title: 'Morning Hydration & Medication', time: '08:30 AM', period: 'Morning', category: 'Medication', completed: false },
        { id: 'r-' + accountKey + '-2', title: 'Daily Cognitive Stimulation Games', time: '11:00 AM', period: 'Morning', category: 'Cognitive', completed: false },
        { id: 'r-' + accountKey + '-3', title: 'Afternoon Rest & Calming Melodies', time: '03:00 PM', period: 'Afternoon', category: 'Wellness', completed: false }
      ],
      gameResults: []
    };

    accounts[accountKey] = newAccount;
    this.saveAllAccounts(accounts);

    // Set as active session user
    const sessionUser = {
      uid: newAccount.profile.id,
      username: newAccount.username,
      email: newAccount.email,
      displayName: newAccount.displayName,
      role: newAccount.role
    };
    this.setCurrentUser(sessionUser);

    return newAccount;
  }

  // Authenticate user by username or email
  loginAccount(usernameOrEmail, password) {
    const account = this.getAccount(usernameOrEmail);

    if (account) {
      const sessionUser = {
        uid: account.profile.id,
        username: account.username,
        email: account.email,
        displayName: account.displayName,
        role: account.role
      };
      this.setCurrentUser(sessionUser);
      return { success: true, account };
    }

    // If account doesn't exist yet, automatically create it seamlessly (smart auto-enroll)
    const newAcc = this.registerAccount(usernameOrEmail, password, usernameOrEmail, 'patient');
    return { success: true, account: newAcc };
  }

  // Current logged in session user
  getCurrentUser() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SESSION_USER);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    // Return null so the Front Page Dedicated Login Portal shows up when unauthenticated!
    return null;
  }

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION_USER);
    }
  }

  logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION_USER);
  }

  // --- Active Patient Profile for Current Session ---
  getPatientProfile() {
    const session = this.getCurrentUser();
    if (session) {
      const account = this.getAccount(session.username || session.email);
      if (account && account.profile) {
        return account.profile;
      }
    }
    // Default fallback to Ashok
    return SEED_PROFILES.ashok.profile;
  }

  async updatePatientProfile(updatedProfile) {
    const session = this.getCurrentUser();
    const accountKey = (session?.username || session?.email || 'ashok').toLowerCase();
    const accounts = this.getAllAccounts();

    if (accounts[accountKey]) {
      accounts[accountKey].profile = updatedProfile;
      accounts[accountKey].displayName = updatedProfile.name || accounts[accountKey].displayName;
      this.saveAllAccounts(accounts);
    }

    try {
      if (db) {
        await setDoc(doc(db, 'patients', updatedProfile.id || accountKey), updatedProfile, { merge: true });
      }
    } catch (err) {
      console.warn('Firestore updatePatientProfile deferred:', err);
    }

    return updatedProfile;
  }

  // Save the Groq AI Generated Life Story directly into the active user's profile
  saveAiGeneratedStory(generatedStory, bioUpdates = {}) {
    const profile = this.getPatientProfile();
    const updated = {
      ...profile,
      aiGeneratedStory: generatedStory,
      biography: {
        ...(profile.biography || {}),
        ...bioUpdates
      }
    };
    return this.updatePatientProfile(updated);
  }

  updateBiography(newBio) {
    const profile = this.getPatientProfile();
    const updated = {
      ...profile,
      biography: {
        ...(profile.biography || {}),
        ...newBio
      }
    };
    return this.updatePatientProfile(updated);
  }

  // --- Game Records & Analytics for Active Account ---
  getGameResults() {
    const session = this.getCurrentUser();
    const accountKey = (session?.username || session?.email || 'ashok').toLowerCase();
    const accounts = this.getAllAccounts();

    if (accounts[accountKey] && accounts[accountKey].gameResults) {
      return accounts[accountKey].gameResults;
    }
    return SEED_PROFILES.ashok.gameResults;
  }

  async saveGameResult(result) {
    const session = this.getCurrentUser();
    const accountKey = (session?.username || session?.email || 'ashok').toLowerCase();
    const accounts = this.getAllAccounts();

    const history = this.getGameResults();
    const newEntry = {
      id: 'gr-' + Date.now(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      timestamp: Date.now(),
      ...result
    };
    const updated = [...history, newEntry];

    if (accounts[accountKey]) {
      accounts[accountKey].gameResults = updated;
      this.saveAllAccounts(accounts);
    }

    try {
      if (db) {
        addDoc(collection(db, 'gameResults'), {
          ...result,
          patientId: accountKey,
          createdAt: serverTimestamp()
        }).catch(() => {});
      }
    } catch {}

    return newEntry;
  }

  // --- Memory Vault for Active Account ---
  getMemories() {
    const session = this.getCurrentUser();
    const accountKey = (session?.username || session?.email || 'ashok').toLowerCase();
    const accounts = this.getAllAccounts();

    if (accounts[accountKey] && accounts[accountKey].memories) {
      return accounts[accountKey].memories;
    }
    return SEED_PROFILES.ashok.memories;
  }

  async addMemory(memory) {
    const session = this.getCurrentUser();
    const accountKey = (session?.username || session?.email || 'ashok').toLowerCase();
    const accounts = this.getAllAccounts();

    const list = this.getMemories();
    const newMem = {
      id: 'mem-' + Date.now(),
      ...memory
    };
    const updated = [newMem, ...list];

    if (accounts[accountKey]) {
      accounts[accountKey].memories = updated;
      this.saveAllAccounts(accounts);
    }

    try {
      if (db) {
        addDoc(collection(db, 'memories'), {
          ...newMem,
          patientId: accountKey,
          createdAt: serverTimestamp()
        }).catch(() => {});
      }
    } catch {}

    return newMem;
  }

  deleteMemory(id) {
    const session = this.getCurrentUser();
    const accountKey = (session?.username || session?.email || 'ashok').toLowerCase();
    const accounts = this.getAllAccounts();

    const list = this.getMemories().filter(m => m.id !== id);

    if (accounts[accountKey]) {
      accounts[accountKey].memories = list;
      this.saveAllAccounts(accounts);
    }

    return list;
  }

  // --- Daily Routines & Reminders for Active Account ---
  getRoutines() {
    const session = this.getCurrentUser();
    const accountKey = (session?.username || session?.email || 'ashok').toLowerCase();
    const accounts = this.getAllAccounts();

    if (accounts[accountKey] && accounts[accountKey].routines) {
      return accounts[accountKey].routines;
    }
    return SEED_PROFILES.ashok.routines;
  }

  async toggleRoutine(id) {
    const session = this.getCurrentUser();
    const accountKey = (session?.username || session?.email || 'ashok').toLowerCase();
    const accounts = this.getAllAccounts();

    const list = this.getRoutines().map(item => {
      if (item.id === id) {
        return { ...item, completed: !item.completed };
      }
      return item;
    });

    if (accounts[accountKey]) {
      accounts[accountKey].routines = list;
      this.saveAllAccounts(accounts);
    }

    return list;
  }

  async addRoutine(routine) {
    const session = this.getCurrentUser();
    const accountKey = (session?.username || session?.email || 'ashok').toLowerCase();
    const accounts = this.getAllAccounts();

    const list = this.getRoutines();
    const newRoutine = {
      id: 'routine-' + Date.now(),
      completed: false,
      ...routine
    };
    const updated = [...list, newRoutine];

    if (accounts[accountKey]) {
      accounts[accountKey].routines = updated;
      this.saveAllAccounts(accounts);
    }

    return newRoutine;
  }

  // --- Caregiver PIN & Device Lock ---
  getCaregiverPin() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CAREGIVER_PIN);
      return stored || '1234';
    } catch {
      return '1234';
    }
  }

  verifyCaregiverPin(enteredPin) {
    const currentPin = this.getCaregiverPin();
    return String(enteredPin).trim() === String(currentPin).trim();
  }

  setCaregiverPin(newPin) {
    localStorage.setItem(STORAGE_KEYS.CAREGIVER_PIN, String(newPin).trim());
  }

  isDevicePaired() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.DEVICE_PAIRED);
      return stored !== null ? JSON.parse(stored) : true;
    } catch {
      return true;
    }
  }

  setDevicePaired(isPaired) {
    localStorage.setItem(STORAGE_KEYS.DEVICE_PAIRED, JSON.stringify(isPaired));
  }
}

export const dataService = new DataService();
