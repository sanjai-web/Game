import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { sound } from '../../utils/soundEngine';
import { aiCompanion } from '../../services/aiCompanionService';
import AnimeStoryCompanion from '../UI/AnimeStoryCompanion';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Send, 
  Sparkles, 
  Heart, 
  Home, 
  Users, 
  Coffee, 
  HelpCircle, 
  RotateCcw,
  ShieldCheck, 
  Loader2, 
  ArrowLeft,
  AlertCircle,
  Globe
} from 'lucide-react';

export default function AIAssistantPage() {
  const { patientProfile, setActiveTab, speak, voiceEnabled } = useApp();
  const [language, setLanguage] = useState('en'); // 'en' | 'te' | 'ta'

  const patientName = patientProfile.preferredName || patientProfile.name || 'Ashok';

  const [messages, setMessages] = useState([
    {
      id: 'msg-init',
      sender: 'ai',
      text: `Hello ${patientName}! I am your friendly companion. How can I help you today? You can speak into the microphone or ask me anything. You are safe and surrounded by love.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [micStatusMsg, setMicStatusMsg] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Multilingual Prompts for elderly patients in English, Telugu, and Tamil
  const promptsByLang = {
    en: [
      { label: "Where am I right now?", icon: "🏡", query: "Where am I right now? Am I in my own home?" },
      { label: "Tell me about my family", icon: "👨‍👩‍👧", query: "Can you tell me about my loving family and wife?" },
      { label: "I feel a little worried", icon: "💙", query: "I feel a little worried or confused. Can you help me feel calm?" },
      { label: "What did I do in my career?", icon: "💡", query: "What was my career? Tell me about what I achieved." },
      { label: "What should I do right now?", icon: "☕", query: "What is a peaceful, gentle thing I can do right now?" },
      { label: "Tell me something pleasant", icon: "🌸", query: "Can you tell me a pleasant, comforting thought for today?" }
    ],
    te: [
      { label: "నేను ఇప్పుడు ఎక్కడ ఉన్నాను?", icon: "🏡", query: "నేను ఇప్పుడు ఎక్కడ ఉన్నాను? నా ఇంట్లోనే ఉన్నానా?" },
      { label: "నా కుటుంబం గురించి చెప్పండి", icon: "👨‍👩‍👧", query: "నా ప్రియమైన భార్య లక్ష్మి మరియు కుటుంబం గురించి చెప్పండి" },
      { label: "నాకు కొంచెం ఆందోళనగా ఉంది", icon: "💙", query: "నాకు కొంచెం ఆందోళనగా ఉంది, నాకు ధైర్యం చెప్పండి" },
      { label: "నా ఉద్యోగం, వృత్తి ఏమిటి?", icon: "💡", query: "నా ఉద్యోగం ఏమిటి? నేను జీవితంలో ఏమి సాధించాను?" },
      { label: "నేను ఇప్పుడు ఏమి చేయాలి?", icon: "☕", query: "నేను ఇప్పుడు ప్రశాంతంగా ఉండటానికి ఏమి చేయాలి?" },
      { label: "నాకు ఒక మంచి మాట చెప్పండి", icon: "🌸", query: "నాకు ఒక మంచి, సంతోషకరమైన మాట చెప్పండి" }
    ],
    ta: [
      { label: "நான் இப்போது எங்கே இருக்கிறேன்?", icon: "🏡", query: "நான் இப்போது எங்கே இருக்கிறேன்? என் வீட்டில் தானா?" },
      { label: "என் குடும்பத்தைப் பற்றி சொல்லுங்கள்", icon: "👨‍👩‍👧", query: "என் மனைவி லட்சுமி மற்றும் குடும்பத்தைப் பற்றி சொல்லுங்கள்" },
      { label: "எனக்கு கொஞ்சம் பயமாக இருக்கிறது", icon: "💙", query: "எனக்கு கொஞ்சம் பயமாக இருக்கிறது, எனக்கு அமைதி தாருங்கள்" },
      { label: "என் வேலை, சாதனை என்ன?", icon: "💡", query: "என் வேலை என்னவாக இருந்தது? நான் என்ன சாதித்தேன்?" },
      { label: "இப்போது நான் என்ன செய்ய வேண்டும்?", icon: "☕", query: "இப்போது நான் என்ன செய்ய வேண்டும்?" },
      { label: "ஒரு நல்ல அமைதியான செய்தி சொல்லுங்கள்", icon: "🌸", query: "எனக்கு ஒரு நல்ல, அமைதியான செய்தி சொல்லுங்கள்" }
    ]
  };

  const getLangCode = (lang) => {
    if (lang === 'te') return 'te-IN';
    if (lang === 'ta') return 'ta-IN';
    return 'en-US';
  };

  // Switch Language
  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    sound.stopSpeaking();
    setIsSpeaking(false);
    setMicStatusMsg('');

    let greetingText = '';
    const code = getLangCode(newLang);

    if (newLang === 'te') {
      greetingText = `నమస్కారం అశోక్ గారు! 🙏 నేను మీ మిత్రుడిని. నేను మీకు ఎలా సహాయపడగలను? మీరు సురక్షితంగా ఉన్నారు.`;
    } else if (newLang === 'ta') {
      greetingText = `வணக்கம் அசோக்! 🌸 நான் உங்கள் நண்பன். உங்களுக்கு நான் எப்படி உதவ முடியும்? நீங்கள் பாதுகாப்பாக இருக்கிறீர்கள்.`;
    } else {
      greetingText = `Hello ${patientName}! I am your friendly companion. How can I help you today?`;
    }

    setMessages(prev => [
      ...prev,
      {
        id: 'msg-lang-' + Date.now(),
        sender: 'ai',
        text: greetingText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    sound.speak(greetingText, code);
    setIsSpeaking(true);
  };

  // Greet patient aloud on initial load
  useEffect(() => {
    const timer = setTimeout(() => {
      const greeting = `Hello ${patientName}! How can I help you today? I am right here with you.`;
      sound.speak(greeting, 'en-US');
      setIsSpeaking(true);
    }, 400);

    return () => {
      clearTimeout(timer);
      sound.stopSpeaking();
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
    };
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, interimText]);

  // Robust Multilingual Speech Recognition
  const toggleVoiceListening = async () => {
    sound.stopSpeaking();
    setIsSpeaking(false);
    setMicStatusMsg('');
    setInterimText('');

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicStatusMsg("Speech recognition is not built into this browser. Please use Google Chrome or Microsoft Edge, or tap any question below!");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      setIsListening(false);
      return;
    }

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach(track => track.stop());
        } catch (permError) {
          console.warn("Microphone permission denied:", permError);
          setMicStatusMsg("Microphone access was blocked. Please click the lock or settings icon in your browser URL bar and set Microphone to 'Allow'.");
          return;
        }
      }

      const recog = new SpeechRecognition();
      recog.continuous = false;
      recog.interimResults = true;
      recog.lang = getLangCode(language); // 'en-US', 'te-IN', or 'ta-IN'
      recog.maxAlternatives = 1;

      recog.onstart = () => {
        setIsListening(true);
        const promptText = language === 'te' 
          ? "వినడం జరుగుతోంది... మాట్లాడండి!" 
          : language === 'ta' 
          ? "கேட்கிறது... பேசுங்கள்!" 
          : "Listening... Speak now!";
        setMicStatusMsg(promptText);
        sound.playCardFlip();
      };

      recog.onresult = (event) => {
        let interim = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const res = event.results[i];
          if (res.isFinal) {
            finalTranscript += res[0].transcript;
          } else {
            interim += res[0].transcript;
          }
        }

        if (interim) {
          setInterimText(interim);
        }

        if (finalTranscript) {
          setInterimText('');
          setIsListening(false);
          handleSendMessage(finalTranscript);
        }
      };

      recog.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
        setInterimText('');

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicStatusMsg("Microphone permission was blocked. Please click the lock icon in your browser's address bar to enable your microphone.");
        } else if (event.error === 'no-speech') {
          setMicStatusMsg("No voice heard. Please tap again and speak into your microphone.");
        } else {
          setMicStatusMsg(`Microphone notice (${event.error}). Tap again or use the questions below.`);
        }
      };

      recog.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recog;
      recog.start();

    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setIsListening(false);
      setMicStatusMsg("Unable to access microphone. Please check browser settings or tap a question below.");
    }
  };

  const handleSendMessage = async (userText) => {
    const textToSend = userText || inputText;
    if (!textToSend.trim()) return;

    sound.stopSpeaking();
    setIsSpeaking(false);
    setMicStatusMsg('');
    setInterimText('');

    const userMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    sound.playCardFlip();

    try {
      const lower = textToSend.toLowerCase();
      let topic = 'general';
      if (lower.includes('where am i') || lower.includes('home') || lower.includes('room') || lower.includes('ఎక్కడ') || lower.includes('எங்கே')) {
        topic = 'where_am_i';
      } else if (lower.includes('family') || lower.includes('wife') || lower.includes('son') || lower.includes('lakshmi') || lower.includes('కుటుంబం') || lower.includes('குடும்பம்')) {
        topic = 'family';
      } else if (lower.includes('career') || lower.includes('work') || lower.includes('engineer') || lower.includes('ఉద్యోగం') || lower.includes('வேலை')) {
        topic = 'career';
      } else if (lower.includes('who am i') || lower.includes('story')) {
        topic = 'who_am_i';
      }

      // Query Groq with language specification
      const botReplyText = await aiCompanion.askCompanion(textToSend, topic, language);

      const aiMessage = {
        id: 'msg-' + (Date.now() + 1),
        sender: 'ai',
        text: botReplyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMessage]);

      // Speak in matching language
      sound.speak(botReplyText, getLangCode(language));
      setIsSpeaking(true);

    } catch (err) {
      console.error(err);
      const fallbackReply = language === 'te'
        ? `అశోక్ గారు, మీరు తిరుపతిలోని మీ ప్రశాంతమైన ఇంట్లోనే ఉన్నారు. ఏ ఆందోళన అవసరం లేదు, మీ కుటుంబం మీతోనే ఉంది.`
        : language === 'ta'
        ? `அசோக், நீங்கள் உங்கள் வீட்டில் பாதுகாப்பாக இருக்கிறீர்கள். கவலைப்பட வேண்டாம், உங்கள் குடும்பம் உங்களுடன் இருக்கிறது.`
        : `Hello ${patientName}. You are completely safe, warm, and resting in your comfortable home. Everything is peaceful and taken care of today.`;

      setMessages(prev => [...prev, {
        id: 'msg-' + (Date.now() + 1),
        sender: 'ai',
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
      sound.speak(fallbackReply, getLangCode(language));
      setIsSpeaking(true);
    } finally {
      setIsLoading(false);
    }
  };

  const replayMessageVoice = (text) => {
    if (isSpeaking) {
      sound.stopSpeaking();
      setIsSpeaking(false);
    } else {
      sound.speak(text, getLangCode(language));
      setIsSpeaking(true);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6 animate-fade-in">
      
      {/* Top Header & Back Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div>
          <button
            onClick={() => {
              sound.stopSpeaking();
              setActiveTab('patient-home');
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>

          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '8s' }} />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Compassionate Voice Assistant
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Your soothing companion for <strong className="text-indigo-600 dark:text-indigo-400">{patientName}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Language Switcher & Audio Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          
          {/* Language Selector Segment */}
          <div className="flex items-center p-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold shadow-inner">
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              className={`px-3 py-1 rounded-full transition-all ${
                language === 'en'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              English
            </button>

            <button
              type="button"
              onClick={() => handleLanguageChange('te')}
              className={`px-3 py-1 rounded-full transition-all ${
                language === 'te'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              తెలుగు (Telugu)
            </button>

            <button
              type="button"
              onClick={() => handleLanguageChange('ta')}
              className={`px-3 py-1 rounded-full transition-all ${
                language === 'ta'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              தமிழ் (Tamil)
            </button>
          </div>

          {/* Pause Audio Button */}
          {isSpeaking && (
            <button
              onClick={() => {
                sound.stopSpeaking();
                setIsSpeaking(false);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-bold border border-rose-200 dark:border-rose-800 transition-colors"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          )}

        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Animated Voice Anime Companion & Voice Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Animated Anime Companion */}
          <AnimeStoryCompanion 
            isSpeaking={isSpeaking} 
            topic="who_am_i" 
            patientName={patientName}
            onPoke={() => {
              const msg = language === 'te'
                ? `అశోక్ గారు! నేను మీ మాటలు వింటున్నాను. ఏ ప్రశ్నించినా అడగండి.`
                : language === 'ta'
                ? `அசோக்! நான் உங்கள் பேச்சை கேட்கிறேன். என்னிடம் எதையும் கேளுங்கள்.`
                : `Hello ${patientName}! I am right here listening. Tap the microphone anytime.`;
              sound.speak(msg, getLangCode(language));
              setIsSpeaking(true);
            }}
          />

          {/* Big Voice Microphone Button for Elderly Seniors */}
          <div className="p-6 rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-apple text-center space-y-4">
            
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              {language === 'te' ? 'మైక్రోఫోన్ ద్వారా మాట్లాడండి' : language === 'ta' ? 'மைக் மூலம் பேசலாம்' : 'One-Touch Voice Conversation'}
            </span>

            {/* Glowing Big Button */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={toggleVoiceListening}
                className={`relative w-28 h-28 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-2xl ${
                  isListening
                    ? 'bg-rose-600 text-white ring-8 ring-rose-200 dark:ring-rose-950 animate-pulse scale-105'
                    : isSpeaking
                    ? 'bg-gradient-to-tr from-emerald-500 to-teal-600 text-white ring-8 ring-emerald-100 dark:ring-emerald-950 scale-100'
                    : 'bg-gradient-to-tr from-indigo-600 via-indigo-700 to-violet-600 text-white hover:scale-105 ring-8 ring-indigo-50 dark:ring-slate-800'
                }`}
                title={isListening ? "Listening... Tap to stop" : "Tap to Speak"}
              >
                {isListening ? (
                  <>
                    <Mic className="w-9 h-9 animate-bounce text-white" />
                    <span className="text-[10px] font-black mt-1 uppercase tracking-wider">
                      {language === 'te' ? 'వింటోంది' : language === 'ta' ? 'கேட்கிறது' : 'Listening'}
                    </span>
                  </>
                ) : isSpeaking ? (
                  <>
                    <Volume2 className="w-9 h-9 text-white animate-pulse" />
                    <span className="text-[10px] font-black mt-1 uppercase tracking-wider">
                      {language === 'te' ? 'మాట్లాడుతోంది' : language === 'ta' ? 'பேசுகிறது' : 'Speaking'}
                    </span>
                  </>
                ) : (
                  <>
                    <Mic className="w-9 h-9 text-white" />
                    <span className="text-[10px] font-black mt-1 uppercase tracking-wider">
                      {language === 'te' ? 'మాట్లాడండి' : language === 'ta' ? 'பேச தட்டவும்' : 'Tap to Talk'}
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Live Audio Waves when Listening */}
            {isListening && (
              <div className="space-y-2 animate-fade-in">
                <div className="flex items-center justify-center gap-1.5 py-1">
                  <span className="w-1.5 h-6 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-10 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1.5 h-4 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  <span className="w-1.5 h-8 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '450ms' }}></span>
                  <span className="w-1.5 h-5 bg-rose-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></span>
                </div>
                {interimText && (
                  <p className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs font-semibold text-rose-800 dark:text-rose-200 italic">
                    "{interimText}..."
                  </p>
                )}
              </div>
            )}

            {/* Microphone Status Notice */}
            {micStatusMsg ? (
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-medium text-left flex items-start gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{micStatusMsg}</span>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                {isListening 
                  ? "🎙️ Speak clearly and gently into your microphone..." 
                  : isSpeaking 
                  ? "🔊 Speaking calmly to comfort you." 
                  : (language === 'te' ? 'మైక్రోఫోన్ బటన్ నొక్కి మాట్లాడండి.' : language === 'ta' ? 'மைக் பட்டனை அழுத்தி பேசவும்.' : 'Tap the microphone to speak aloud.')}
              </p>
            )}

            {/* Dementia Calmness Guarantee */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
              <span>
                {language === 'te' ? 'తెలుగు, தமிழ் & English భాషలలో పూర్తి సహకారం' : language === 'ta' ? 'தமிழ், தெலுங்கு மற்றும் ஆங்கிலத்தில் பேசும்' : 'Supports English, Telugu & Tamil'}
              </span>
            </div>

          </div>

          {/* Quick One-Tap Reassurance Questions in Selected Language */}
          <div className="p-5 rounded-[2.5rem] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-apple space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
              <span>
                {language === 'te' ? 'త్వరిత ప్రశ్నలు (నొక్కండి)' : language === 'ta' ? 'விரைவு கேள்விகள்' : 'Tap Any Question to Ask Aloud'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {(promptsByLang[language] || promptsByLang.en).map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q.query)}
                  className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/80 dark:bg-slate-800/60 dark:hover:bg-indigo-950/60 border border-slate-200/60 dark:border-slate-700/60 text-left transition-all text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-300 hover:scale-[1.01]"
                >
                  <span className="text-base">{q.icon}</span>
                  <span className="flex-1">{q.label}</span>
                  <span className="text-[10px] text-indigo-500 font-bold">Ask ➔</span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Live Human-Like Voicebot Conversation (7 cols) */}
        <div className="lg:col-span-7 flex flex-col h-[650px] bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200/80 dark:border-slate-800 shadow-apple overflow-hidden">
          
          {/* Conversation Header */}
          <div className="p-4 px-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {language === 'te' ? 'ప్రత్యక్ష సహాయ సంభాషణ' : language === 'ta' ? 'நேரலை குரல் உரையாடல்' : 'Live Conversation with Companion'}
              </span>
            </div>
            
            <button
              onClick={() => {
                setMessages([
                  {
                    id: 'msg-init-reset',
                    sender: 'ai',
                    text: language === 'te'
                      ? `నమస్కారం అశోక్ గారు! మీరు ఎలా ఉన్నారు? నేను మీకు తోడుగా ఉన్నాను.`
                      : language === 'ta'
                      ? `வணக்கம் அசோக்! நீங்கள் எப்படி இருக்கிறீர்கள்? நான் உங்களுடன் இருக்கிறேன்.`
                      : `Hello ${patientName}! How are you feeling right now? I am right here with you.`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  }
                ]);
              }}
              className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{language === 'te' ? 'చాట్ క్లియర్' : language === 'ta' ? 'அழி' : 'Clear Chat'}</span>
            </button>
          </div>

          {/* Chat Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm mt-1">
                    ✨
                  </div>
                )}

                <div className={`max-w-[85%] rounded-3xl p-4 sm:p-5 shadow-sm space-y-2 ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-50 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200/70 dark:border-slate-700/70'
                }`}>
                  <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line font-medium font-sans">
                    {m.text}
                  </p>

                  <div className={`flex items-center justify-between pt-1 border-t text-[10px] ${
                    m.sender === 'user' 
                      ? 'border-white/20 text-indigo-200' 
                      : 'border-slate-200/50 dark:border-slate-700/50 text-slate-400'
                  }`}>
                    <span>{m.timestamp}</span>
                    
                    {m.sender === 'ai' && (
                      <button
                        onClick={() => replayMessageVoice(m.text)}
                        className="flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                        title="Replay speech"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>{language === 'te' ? 'మళ్లీ వినండి' : language === 'ta' ? 'மீண்டும் கேட்க' : 'Listen Again'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {m.sender === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-xs shrink-0 shadow-sm mt-1">
                    {patientName.charAt(0)}
                  </div>
                )}
              </div>
            ))}

            {/* Live Interim Transcript Bubble while User is Speaking */}
            {isListening && interimText && (
              <div className="flex gap-3 justify-end animate-fade-in">
                <div className="max-w-[85%] rounded-3xl p-4 bg-indigo-500/80 text-white border border-indigo-400/40 shadow-md">
                  <p className="text-xs sm:text-sm italic">
                    "{interimText}..."
                  </p>
                  <span className="text-[10px] text-indigo-200 block text-right mt-1">
                    {language === 'te' ? 'వింటోంది...' : language === 'ta' ? 'கேட்கிறது...' : 'Hearing you live...'}
                  </span>
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xs shrink-0 shadow-sm">
                  ✨
                </div>
                <div className="p-4 rounded-3xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                  <span>
                    {language === 'te' ? 'ఆలోచిస్తోంది...' : language === 'ta' ? 'பதிலை தயாரிக்கிறது...' : 'Thinking peacefully...'}
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Text & Voice Input Bar */}
          <div className="p-3 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              {/* Mini Mic Shortcut */}
              <button
                type="button"
                onClick={toggleVoiceListening}
                className={`p-2.5 rounded-full transition-all shrink-0 ${
                  isListening 
                    ? 'bg-rose-500 text-white animate-pulse' 
                    : 'bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50'
                }`}
                title="Speak Question"
              >
                <Mic className="w-4 h-4" />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  language === 'te' 
                    ? 'ఏదైనా అడగండి లేదా మాట్లాడండి...' 
                    : language === 'ta' 
                    ? 'எதையும் கேளுங்கள் அல்லது பேசுங்கள்...' 
                    : 'Ask anything, or tap the microphone...'
                }
                className="flex-1 px-4 py-3 rounded-full text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />

              <button
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className="w-11 h-11 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white flex items-center justify-center shrink-0 shadow-md transition-all"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
