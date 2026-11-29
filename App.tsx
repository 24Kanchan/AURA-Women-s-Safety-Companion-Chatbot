import React, { useState, useEffect, useRef, useMemo } from 'react';
import { GlassCard } from './components/GlassCard';
import { ChatBubble } from './components/ChatBubble';
import { useVoiceInteraction } from './hooks/useVoiceInteraction';
import { getGeminiResponse } from './services/geminiService';
import { Message, AppState, LanguageCode } from './types';

// --- Types for Local Features ---
type OverlayMode = 'NONE' | 'SAFETY_MENU' | 'EMERGENCY_MENU' | 'FAKE_CALL';

// --- Translations ---
const TRANSLATIONS = {
  'en-US': {
    app_name: "AURA",
    tagline: "Safety Companion",
    sos: "SOS",
    tap_to_speak: "Tap to Speak",
    listening: "Listening...",
    processing: "Thinking...",
    speaking: "Aura is speaking...",
    stop_speaking: "Stop Audio",
    replay: "Replay",
    type_placeholder: "Type message...",
    safety_check: "Safety Check",
    need_help: "Emergency Tools",
    location: "Share Location",
    quote: "You are brave. You are strong. You are never alone.",
    disclaimer: "For real emergencies, call 100.",
    tools_title: "Emergency Tools",
    scenarios_title: "Safety Scenarios",
    siren_loud: "LOUD SIREN",
    siren_stop: "STOP SIREN",
    fake_call: "Fake Call",
    call_police: "Call Police",
    ai_advice: "AI Advice",
    mom: "Mom",
    mobile: "Mobile",
    decline: "Decline",
    accept: "Accept",
    mute: "Mute",
    speaker: "Speaker",
    keypad: "Keypad",
    alert_sos_sent: "SOS Mode Activated. Alerts sent to emergency contacts.",
    location_shared: "My current location is:",
    location_error: "Location access failed. Sharing text request only.",
    welcome_message: "Hello, I’m Aura. I’m with you, and I’m listening.\n\nUse the microphone to speak, the keyboard to type, or press the SOS button if you feel unsafe.\n\nI’m here to help you.",
    share_location_btn_text: "Share my location.",
    nearby_help: "Nearby Help",
    find_police: "Find Police",
    find_hospital: "Find Hospital",
    find_pharmacy: "Find Pharmacy"
  },
  'hi-IN': {
    app_name: "AURA",
    tagline: "सुरक्षा साथी",
    sos: "SOS",
    tap_to_speak: "बोलें",
    listening: "सुन रही हूँ...",
    processing: "सोच रही हूँ...",
    speaking: "बोल रही हूँ...",
    stop_speaking: "रोकें",
    replay: "पुनः सुनें",
    type_placeholder: "सन्देश लिखें...",
    safety_check: "सुरक्षा जाँच",
    need_help: "आपातकालीन",
    location: "लोकेशन भेजें",
    quote: "आप बहादुर हैं। आप मजबूत हैं। आप अकेली नहीं हैं।",
    disclaimer: "आपात स्थिति में 100 डायल करें।",
    tools_title: "आपातकालीन उपकरण",
    scenarios_title: "सुरक्षा परिदृश्य",
    siren_loud: "तेज सायरन",
    siren_stop: "सायरन बंद",
    fake_call: "फर्जी कॉल",
    call_police: "पुलिस कॉल",
    ai_advice: "AI सलाह",
    mom: "माँ",
    mobile: "मोबाइल",
    decline: "काटें",
    accept: "उठाएं",
    mute: "म्यूट",
    speaker: "स्पीकर",
    keypad: "कीपैड",
    alert_sos_sent: "SOS मोड सक्रिय।",
    location_shared: "मेरी लोकेशन:",
    location_error: "लोकेशन नहीं मिली।",
    welcome_message: "नमस्ते, मैं औरा हूँ। मैं आपके साथ हूँ और सुन रही हूँ।\n\nबोलने के लिए माइक का उपयोग करें, टाइप करने के लिए कीबोर्ड, या यदि आप असुरक्षित महसूस करें तो SOS बटन दबाएं।\n\nमैं आपकी मदद के लिए यहाँ हूँ।",
    share_location_btn_text: "मेरी लोकेशन भेजो",
    nearby_help: "आसपास की मदद",
    find_police: "पुलिस खोजें",
    find_hospital: "अस्पताल खोजें",
    find_pharmacy: "दवा की दुकान"
  },
  'mr-IN': {
    app_name: "AURA",
    tagline: "सुरक्षा साथी",
    sos: "SOS",
    tap_to_speak: "बोला",
    listening: "ऐकत आहे...",
    processing: "विचार करत आहे...",
    speaking: "बोलत आहे...",
    stop_speaking: "थांबवा",
    replay: "पुन्हा ऐका",
    type_placeholder: "मेसेज लिहा...",
    safety_check: "सुरक्षा तपासणी",
    need_help: "आणीबाणी",
    location: "लोकेशन पाठवा",
    quote: "तू शूर आहेस. तू कणखर आहेस. तू एकटी नाहीस.",
    disclaimer: "आणीबाणीसाठी 100 डायल करा.",
    tools_title: "आणीबाणी साधने",
    scenarios_title: "सुरक्षा परिस्थिती",
    siren_loud: "जोरात सायरन",
    siren_stop: "सायरन थांबवा",
    fake_call: "फेक कॉल",
    call_police: "पोलीस कॉल",
    ai_advice: "AI सल्ला",
    mom: "आई",
    mobile: "मोबाईल",
    decline: "कट करा",
    accept: "स्वीकारा",
    mute: "म्यूट",
    speaker: "स्पीकर",
    keypad: "कीपॅड",
    alert_sos_sent: "SOS मोड सक्रिय.",
    location_shared: "माझे लोकेशन:",
    location_error: "लोकेशन मिळाले नाही.",
    welcome_message: "नमस्कार, मी औरा आहे. मी तुमच्यासोबत आहे आणि ऐकत आहे.\n\nबोलण्यासाठी माइक वापरा, टाइप करण्यासाठी कीबोर्ड, किंवा तुम्हाला असुरक्षित वाटत असल्यास SOS बटण दाबा.\n\nमी तुमच्या मदतीसाठी येथे आहे.",
    share_location_btn_text: "माझे लोकेशन शेअर करा",
    nearby_help: "जवळपासची मदत",
    find_police: "पोलीस शोधा",
    find_hospital: "रुग्णालय शोधा",
    find_pharmacy: "औषध दुकान"
  }
};

const GET_SAFETY_SCENARIOS = (lang: LanguageCode) => {
  const isHindi = lang === 'hi-IN';
  const isMarathi = lang === 'mr-IN';
  
  if (isHindi) {
     return [
      { icon: 'fa-taxi', label: 'टैक्सी/कैब', prompt: 'मैं टैक्सी में हूँ। सुरक्षा के लिए मुझे क्या चेक करना चाहिए?' },
      { icon: 'fa-person-walking', label: 'अकेले चलना', prompt: 'मैं अकेले चल रही हूँ। मुझे क्या सावधानी बरतनी चाहिए?' },
      { icon: 'fa-bus', label: 'पब्लिक ट्रांसपोर्ट', prompt: 'मैं बस/मेट्रो में हूँ। सुरक्षित कैसे रहूँ?' },
      { icon: 'fa-handshake', label: 'अनजान व्यक्ति', prompt: 'मैं किसी अनजान व्यक्ति से मिल रही हूँ। सुरक्षा नियम क्या हैं?' },
      { icon: 'fa-martini-glass-citrus', label: 'ड्रिंक में मिलावट?', prompt: 'मुझे लग रहा है मेरी ड्रिंक में कुछ मिलाया है। मुझे चक्कर आ रहे हैं। क्या करूँ?' },
      { icon: 'fa-eye', label: 'पीछा करना', prompt: 'कोई मेरा पीछा कर रहा है। मुझे तुरंत क्या करना चाहिए?' },
      { icon: 'fa-house-crack', label: 'घरेलू हिंसा', prompt: 'मैं घरेलू हिंसा की स्थिति में हूँ। मुझे सुरक्षित बाहर निकलने में मदद करें।' },
      { icon: 'fa-house-user', label: 'घर पर अकेली', prompt: 'मैं घर पर अकेली हूँ और डर लग रहा है। मुझे क्या चेक करना चाहिए?' },
      { icon: 'fa-brain', label: 'पैनिक अटैक', prompt: 'मुझे पैनिक अटैक आ रहा है। कृपया मुझे शांत होने में मदद करें।' },
    ];
  }

  if (isMarathi) {
     return [
      { icon: 'fa-taxi', label: 'टॅक्सी/कॅब', prompt: 'मी टॅक्सीमध्ये आहे. सुरक्षिततेसाठी मी काय तपासावे?' },
      { icon: 'fa-person-walking', label: 'एकटे चालताना', prompt: 'मी एकटी चालत आहे. मी कोणती खबरदारी घ्यावी?' },
      { icon: 'fa-bus', label: 'सार्वजनिक वाहतूक', prompt: 'मी बस/मेट्रोमध्ये आहे. सुरक्षित कसे राहावे?' },
      { icon: 'fa-handshake', label: 'अनोळखी व्यक्ती', prompt: 'मी एका नवीन व्यक्तीला भेटत आहे. सुरक्षा नियम काय आहेत?' },
      { icon: 'fa-martini-glass-citrus', label: 'ड्रिंकमध्ये भेसळ?', prompt: 'मला वाटते माझ्या ड्रिंकमध्ये काहीतरी मिसळले आहे. मला चक्कर येत आहे. मी काय करू?' },
      { icon: 'fa-eye', label: 'पाठलाग', prompt: 'कोणीतरी माझा पाठलाग करत आहे. मी त्वरित काय करावे?' },
      { icon: 'fa-house-crack', label: 'घरगुती हिंसाचार', prompt: 'मी घरगुती हिंसाचाराचा सामना करत आहे. मला सुरक्षितपणे बाहेर पडण्यास मदत करा.' },
      { icon: 'fa-house-user', label: 'घरी एकटी', prompt: 'मी घरी एकटी आहे आणि मला भीती वाटत आहे. मी काय तपासावे?' },
      { icon: 'fa-brain', label: 'पॅनिक अटॅक', prompt: 'मला पॅनिक अटॅक येत आहे. कृपया मला शांत होण्यास मदत करा.' },
    ];
  }

  // Default English
  return [
    { icon: 'fa-taxi', label: 'In a Cab', prompt: 'I am currently in a taxi or ride-share. Please provide a safety checklist and things I should verify immediately.' },
    { icon: 'fa-person-walking', label: 'Walking', prompt: 'I am walking alone, possibly at night. What precautions should I take right now?' },
    { icon: 'fa-bus', label: 'Transport', prompt: 'I am on public transport (bus/metro). How do I stay safe and alert?' },
    { icon: 'fa-handshake', label: 'Meeting', prompt: 'I am meeting someone new (date/buyer) for the first time. What safety rules should I follow?' },
    { icon: 'fa-martini-glass-citrus', label: 'Spiked?', prompt: 'I suspect my drink has been spiked. I feel dizzy and weird. What should I do immediately?' },
    { icon: 'fa-eye', label: 'Followed', prompt: 'I think I am being followed. What are the immediate counter-surveillance and safety steps?' },
    { icon: 'fa-house-crack', label: 'Violence', prompt: 'I am in a domestic violence situation and need to de-escalate or find a safe exit. Guide me.' },
    { icon: 'fa-house-user', label: 'Home Alone', prompt: 'I am home alone and feel uneasy. What security checks should I do?' },
    { icon: 'fa-brain', label: 'Panic', prompt: 'I am having a panic attack. Please help me ground myself.' },
  ];
};

const App: React.FC = () => {
  // --- State ---
  const [language, setLanguage] = useState<LanguageCode>('en-US');
  const t = TRANSLATIONS[language];
  
  // Initial message
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'model',
      text: t.welcome_message,
      timestamp: new Date(),
    }
  ]);

  // Helper to find last AI message for replay
  const lastAiMessage = useMemo(() => {
    return [...messages].reverse().find(m => m.role === 'model');
  }, [messages]);

  // Update welcome message when language changes if it's the only message
  useEffect(() => {
    if (messages.length === 1 && messages[0].id === 'init') {
        setMessages([{
            id: 'init',
            role: 'model',
            text: t.welcome_message,
            timestamp: new Date(),
        }]);
    }
  }, [language]);

  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [overlayMode, setOverlayMode] = useState<OverlayMode>('NONE');
  const [sirenActive, setSirenActive] = useState(false);
  const [fakeCallTimer, setFakeCallTimer] = useState(0);
  const [fakeCallActive, setFakeCallActive] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  // --- Safe Arrival Check State ---
  const [awaitingSafetyResponse, setAwaitingSafetyResponse] = useState(false);
  const safetyCheckTimeoutRef = useRef<any>(null);
  
  // Fake Call Audio Controls
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const sirenOscillatorRef = useRef<OscillatorNode | null>(null);
  const sirenContextRef = useRef<AudioContext | null>(null);
  const sirenIntervalRef = useRef<any>(null);
  
  const ringtoneRef = useRef<HTMLAudioElement | null>(null);

  // --- Helpers ---

  useEffect(() => {
    ringtoneRef.current = new Audio("https://assets.mixkit.co/sfx/preview/mixkit-digital-telephone-ring-1350.mp3");
    ringtoneRef.current.loop = true;
    
    return () => {
      if (ringtoneRef.current) {
        ringtoneRef.current.pause();
        ringtoneRef.current = null;
      }
      if (safetyCheckTimeoutRef.current) {
        clearTimeout(safetyCheckTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const audio = ringtoneRef.current;
    if (!audio) return;
    if (overlayMode === 'FAKE_CALL' && !fakeCallActive) {
      audio.currentTime = 0;
      audio.play().catch(e => console.error("Ringtone playback failed:", e));
    } else {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [overlayMode, fakeCallActive]);

  const toggleSiren = () => {
    if (sirenActive) {
      if (sirenOscillatorRef.current) {
        sirenOscillatorRef.current.stop();
        sirenOscillatorRef.current.disconnect();
        sirenOscillatorRef.current = null;
      }
      if (sirenIntervalRef.current) clearInterval(sirenIntervalRef.current);
      if (sirenContextRef.current) sirenContextRef.current.close();
      sirenContextRef.current = null;
      setSirenActive(false);
    } else {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      sirenContextRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.5, ctx.currentTime); 

      osc.start();
      sirenOscillatorRef.current = osc;

      let rising = true;
      sirenIntervalRef.current = setInterval(() => {
        if (!sirenOscillatorRef.current) return;
        const now = ctx.currentTime;
        if (rising) {
             sirenOscillatorRef.current.frequency.linearRampToValueAtTime(1200, now + 0.5);
        } else {
             sirenOscillatorRef.current.frequency.linearRampToValueAtTime(600, now + 0.5);
        }
        rising = !rising;
      }, 500);

      setSirenActive(true);
    }
  };

  useEffect(() => {
    let interval: any;
    if (fakeCallActive) {
      interval = setInterval(() => {
        setFakeCallTimer(prev => prev + 1);
      }, 1000);
    } else {
      setFakeCallTimer(0);
      setIsMuted(false);
      setIsSpeakerOn(true); 
    }
    return () => clearInterval(interval);
  }, [fakeCallActive]);

  const formatTimer = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min < 10 ? '0' : ''}${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const scheduleSafetyCheck = () => {
    if (safetyCheckTimeoutRef.current) clearTimeout(safetyCheckTimeoutRef.current);
    safetyCheckTimeoutRef.current = setTimeout(() => {
        triggerSafetyCheck();
    }, 30000); 
  };

  const triggerSafetyCheck = () => {
    let checkText = "Just checking in: Did you arrive safely? (Yes/No)";
    if (language === 'hi-IN') checkText = "बस हालचाल ले रही हूँ: क्या आप सुरक्षित पहुँच गई हैं? (हाँ/नहीं)";
    if (language === 'mr-IN') checkText = "फक्त चौकशी करत आहे: आपण सुरक्षित पोहोचलात का? (हो/नाही)";

    const msg: Message = {
        id: Date.now().toString(),
        role: 'model',
        text: checkText,
        timestamp: new Date()
    };
    setMessages(prev => [...prev, msg]);
    speak(checkText);
    setAwaitingSafetyResponse(true);
    safetyCheckTimeoutRef.current = null;
  };

  const { isListening, isSpeaking, startListening, speak, stopSpeaking } = useVoiceInteraction({
    onInputComplete: (text) => handleUserInput(text),
    language: language
  });

  const handleUserInput = async (text: string) => {
    setOverlayMode('NONE');

    if (awaitingSafetyResponse) {
        setAwaitingSafetyResponse(false);
        if (safetyCheckTimeoutRef.current) clearTimeout(safetyCheckTimeoutRef.current);

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            text: text,
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, userMsg]);

        const lower = text.toLowerCase();
        const positive = ['yes', 'yeah', 'safe', 'arrived', 'ok', 'fine', 'good', 'हाँ', 'हो'];
        const negative = ['no', 'not', 'help', 'danger', 'scared', 'नहीं', 'नाही'];

        if (positive.some(w => lower.includes(w))) {
             let reply = "Great. Stay safe!";
             if (language === 'hi-IN') reply = "बहुत अच्छा। सुरक्षित रहें!";
             if (language === 'mr-IN') reply = "छान. सुरक्षित रहा!";
             
             const aiMsg: Message = { id: Date.now().toString(), role: 'model', text: reply, timestamp: new Date() };
             setMessages(prev => [...prev, aiMsg]);
             speak(reply);
             return;
        } else if (negative.some(w => lower.includes(w))) {
             let reply = "Opening emergency tools.";
             if (language === 'hi-IN') reply = "आपातकालीन उपकरण खोल रही हूँ।";
             if (language === 'mr-IN') reply = "आपत्कालीन साधने उघडत आहे.";

             const aiMsg: Message = { id: Date.now().toString(), role: 'model', text: reply, timestamp: new Date() };
             setMessages(prev => [...prev, aiMsg]);
             speak(reply);
             setOverlayMode('EMERGENCY_MENU');
             return;
        }
    }

    const safetyKeywords = ['taxi', 'cab', 'walking', 'alone', 'scared', 'follow', 'home', 'uber', 'ola', 'auto', 'night', 'dark', 'stranger'];
    if (safetyKeywords.some(w => text.toLowerCase().includes(w)) || safetyCheckTimeoutRef.current) {
        scheduleSafetyCheck();
    }

    let processedText = text;
    let uiText = text;
    
    const locKeywords = ["share my location", "location", "लोकेशन"];
    const isLocationRequest = locKeywords.some(kw => text.toLowerCase().includes(kw.toLowerCase()));

    if (isLocationRequest && text.length < 50) {
      setAppState(AppState.PROCESSING);
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          if (!navigator.geolocation) {
             reject(new Error("Geolocation not supported"));
             return;
          }
          navigator.geolocation.getCurrentPosition(resolve, reject, {
             enableHighAccuracy: true,
             timeout: 8000
          });
        });
        
        const { latitude, longitude } = position.coords;
        // Save user location
        setUserLocation({ lat: latitude, lng: longitude });
        
        processedText = `${t.location_shared} https://www.google.com/maps?q=${latitude},${longitude}`;
        uiText = processedText; 
      } catch (error) {
        console.error("Location access failed", error);
        processedText = "I wanted to share my location, but I could not access GPS data. Please help.";
        uiText = `⚠️ ${t.location_error}`;
      }
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: uiText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setAppState(AppState.PROCESSING);

    // Determine if we should pass location for nearby queries
    const lowerText = text.toLowerCase();
    const isNearbyQuery = lowerText.includes("nearby") || lowerText.includes("find") || lowerText.includes("पास");
    const locationContext = (isNearbyQuery && userLocation) ? userLocation : undefined;

    const aiText = await getGeminiResponse(processedText, language, locationContext);
    
    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: aiText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, aiMsg]);
    setAppState(AppState.SPEAKING);
    speak(aiText);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    handleUserInput(textInput);
    setTextInput("");
  };

  useEffect(() => {
    if (isListening) setAppState(AppState.LISTENING);
    else if (isSpeaking) setAppState(AppState.SPEAKING);
    else if (appState !== AppState.PROCESSING) setAppState(AppState.IDLE);
  }, [isListening, isSpeaking, appState]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleSOS = () => {
    stopSpeaking();
    alert(t.alert_sos_sent); 
    // Softened SOS message
    handleUserInput(`SOS Activated. I feel unsafe. Please guide me.`);
  };

  return (
    <div className="h-screen w-screen relative flex flex-col items-center p-3 md:p-4 overflow-hidden text-white bg-[#0f172a]">
      
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-80"
        style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1621252179027-94459d27d3ee?q=80&w=2670&auto=format&fit=crop")' }} 
      >
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"></div>
      </div>

      {/* COMPACT NAVBAR HEADER */}
      <GlassCard className="w-full max-w-5xl relative flex items-center justify-between p-2 px-4 z-20 mb-3 rounded-full border-white/20 shrink-0 min-h-[60px] shadow-2xl">
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-violet-900/80 to-fuchsia-900/80 backdrop-blur-xl rounded-full opacity-90"></div>

        {/* Left: Identity */}
        <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center shadow-[0_0_10px_rgba(236,72,153,0.5)] border border-white/30">
                <i className="fa-solid fa-shield-heart text-lg text-white"></i>
            </div>
            <div className="flex flex-col">
                <h1 className="font-bold text-lg tracking-widest text-white leading-none font-sans">{t.app_name}</h1>
                <span className="text-[8px] text-pink-200 uppercase tracking-widest font-semibold opacity-80">{t.tagline}</span>
            </div>
        </div>

        {/* Center: Language */}
        <div className="relative z-10 hidden md:flex bg-black/30 p-1 rounded-full backdrop-blur-md border border-white/5">
            {(['en-US', 'hi-IN', 'mr-IN'] as LanguageCode[]).map((lang) => (
                <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all ${
                        language === lang 
                        ? 'bg-white text-purple-900 shadow-sm' 
                        : 'text-gray-400 hover:text-white'
                    }`}
                >
                    {lang === 'en-US' ? 'English' : lang === 'hi-IN' ? 'हिंदी' : 'मराठी'}
                </button>
            ))}
        </div>

        {/* Right: SOS */}
        <div className="relative z-10 flex items-center gap-2">
             <button className="md:hidden w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs" onClick={() => {
                 const next = language === 'en-US' ? 'hi-IN' : language === 'hi-IN' ? 'mr-IN' : 'en-US';
                 setLanguage(next);
             }}>
                 {language === 'en-US' ? 'Eng' : language === 'hi-IN' ? 'हिंदी' : 'मराठी'}
             </button>

            <button 
                onClick={handleSOS}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-full shadow-[0_0_15px_rgba(220,38,38,0.6)] text-xs tracking-wider animate-pulse flex items-center gap-2 border border-red-400/50"
            >
                <i className="fa-solid fa-bell"></i>
                <span className="hidden sm:inline">{t.sos}</span>
            </button>
        </div>
      </GlassCard>

      {/* CHAT AREA */}
      <div className="flex-1 w-full max-w-5xl relative z-10 overflow-hidden flex flex-col min-h-0">
        <GlassCard className="flex-1 overflow-y-auto p-4 mb-3 flex flex-col no-scrollbar relative group rounded-3xl border-white/10 bg-white/5">
          <div ref={chatContainerRef} className="flex flex-col pb-4">
            {messages.map((msg) => (
              <ChatBubble key={msg.id} message={msg} />
            ))}
            {appState === AppState.PROCESSING && (
               <div className="flex justify-start w-full mb-4">
                 <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl rounded-tl-none text-gray-300 text-xs flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce delay-200"></div>
                 </div>
               </div>
            )}
          </div>
          
          {!showKeyboard && (
            <button
                onClick={() => setShowKeyboard(true)}
                className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-lg flex items-center justify-center text-white hover:bg-white/20 transition-all z-20"
            >
                <i className="fa-solid fa-keyboard text-sm"></i>
            </button>
          )}
        </GlassCard>
      </div>

      {/* DASHBOARD CONTROLS */}
      <div className="w-full max-w-5xl z-10 flex flex-col items-center justify-end pb-2 gap-4">
        
        {/* Status Text */}
        <div className="h-6 flex items-center justify-center gap-3">
            <p className={`text-xs font-medium tracking-widest uppercase transition-all duration-300 ${
                appState === AppState.LISTENING ? 'text-pink-400 animate-pulse' : 
                appState === AppState.SPEAKING ? 'text-purple-300' : 'text-gray-500'
            }`}>
              {appState === AppState.IDLE && (showKeyboard ? t.type_placeholder : t.tap_to_speak)}
              {appState === AppState.LISTENING && t.listening}
              {appState === AppState.PROCESSING && t.processing}
              {appState === AppState.SPEAKING && t.speaking}
            </p>
             {appState === AppState.SPEAKING && (
                <button onClick={stopSpeaking} className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center text-red-300 hover:bg-red-500/40"><i className="fa-solid fa-stop text-[10px]"></i></button>
            )}
        </div>

        {/* Main Interface: Mic or Keyboard */}
        <div className="w-full px-2 flex flex-col items-center gap-4">
          
          {/* NEARBY HELP (ONLY IF LOCATION KNOWN) */}
          {userLocation && !showKeyboard && (
              <div className="flex flex-wrap justify-center gap-2 w-full max-w-lg mb-1 animate-in fade-in slide-in-from-bottom-2">
                 <button 
                    onClick={() => handleUserInput("Find nearby police stations")}
                    className="flex-1 min-w-[80px] bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 rounded-lg py-2 flex items-center justify-center gap-2 backdrop-blur-sm transition-all active:scale-95"
                 >
                    <i className="fa-solid fa-building-shield text-blue-300"></i>
                    <span className="text-[10px] text-blue-100 font-medium">{t.find_police}</span>
                 </button>
                 <button 
                    onClick={() => handleUserInput("Find nearby hospitals")}
                    className="flex-1 min-w-[80px] bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 rounded-lg py-2 flex items-center justify-center gap-2 backdrop-blur-sm transition-all active:scale-95"
                 >
                    <i className="fa-solid fa-hospital text-red-300"></i>
                    <span className="text-[10px] text-red-100 font-medium">{t.find_hospital}</span>
                 </button>
                 <button 
                    onClick={() => handleUserInput("Find nearby pharmacies")}
                    className="flex-1 min-w-[80px] bg-green-600/20 hover:bg-green-600/30 border border-green-500/30 rounded-lg py-2 flex items-center justify-center gap-2 backdrop-blur-sm transition-all active:scale-95"
                 >
                    <i className="fa-solid fa-pills text-green-300"></i>
                    <span className="text-[10px] text-green-100 font-medium">{t.find_pharmacy}</span>
                 </button>
              </div>
          )}

          {/* Quick Action Pills */}
          {!showKeyboard && (
              <div className="flex flex-wrap justify-center gap-2 w-full max-w-lg">
                <button 
                    onClick={() => setOverlayMode('SAFETY_MENU')}
                    className="flex-1 min-w-[100px] bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-3 flex flex-col items-center justify-center gap-1 backdrop-blur-sm transition-all active:scale-95"
                >
                    <i className="fa-solid fa-shield-cat text-pink-400 text-lg"></i>
                    <span className="text-[10px] text-gray-300 font-medium">{t.safety_check}</span>
                </button>
                <button 
                    onClick={() => setOverlayMode('EMERGENCY_MENU')}
                    className="flex-1 min-w-[100px] bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl py-3 flex flex-col items-center justify-center gap-1 backdrop-blur-sm transition-all active:scale-95"
                >
                    <i className="fa-solid fa-triangle-exclamation text-red-400 text-lg"></i>
                    <span className="text-[10px] text-red-100 font-medium">{t.need_help}</span>
                </button>
                 <button 
                    onClick={() => handleUserInput(t.share_location_btn_text)}
                    className="flex-1 min-w-[100px] bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl py-3 flex flex-col items-center justify-center gap-1 backdrop-blur-sm transition-all active:scale-95"
                >
                    <i className="fa-solid fa-location-dot text-blue-400 text-lg"></i>
                    <span className="text-[10px] text-gray-300 font-medium">{t.location}</span>
                </button>
              </div>
          )}

          {/* Input Area */}
          {showKeyboard ? (
            <form onSubmit={handleTextSubmit} className="w-full max-w-2xl flex gap-2 items-center animate-in fade-in slide-in-from-bottom-4 duration-300 mb-2">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder={t.type_placeholder}
                        className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-full pl-5 pr-12 py-3 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-pink-500/50 transition-all shadow-lg"
                        autoFocus
                    />
                    <button
                        type="submit"
                        disabled={!textInput.trim() || appState === AppState.PROCESSING}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-pink-500/20 hover:bg-pink-500/40 text-pink-400 flex items-center justify-center transition-all disabled:opacity-50"
                    >
                        <i className="fas fa-paper-plane text-xs"></i>
                    </button>
                </div>
                <button
                    type="button"
                    onClick={() => setShowKeyboard(false)}
                    className="w-10 h-10 flex-shrink-0 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-95"
                >
                    <i className="fas fa-microphone text-gray-400"></i>
                </button>
            </form>
          ) : (
            <div className="relative group mt-2">
                {/* Visual Rings */}
                <div className={`absolute -inset-4 bg-pink-600/30 rounded-full blur-xl transition-all duration-500 ${appState === AppState.LISTENING ? 'opacity-100 scale-125' : 'opacity-0 scale-50'}`}></div>
                <div className={`absolute -inset-1 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full blur opacity-40 group-hover:opacity-75 transition-all duration-300`}></div>
                
                <button
                onClick={startListening}
                disabled={appState === AppState.PROCESSING || appState === AppState.SPEAKING}
                className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl z-20 border
                    ${appState === AppState.LISTENING 
                    ? 'bg-gradient-to-r from-pink-600 to-purple-700 scale-110 border-white/30' 
                    : 'bg-black/60 backdrop-blur-md border-white/20 hover:border-pink-500/50'
                    }
                `}
                >
                <i className={`fas fa-microphone text-2xl transition-colors duration-300 ${appState === AppState.LISTENING ? 'text-white' : 'text-gray-300'}`}></i>
                </button>
            </div>
          )}

            {/* Added Motivational Quote at Bottom */}
            <div className="mt-2 flex flex-col items-center gap-1 text-center pb-2">
              <p className="text-[10px] text-pink-200/60 italic font-medium tracking-wide">
                "{t.quote}"
              </p>
            </div>

        </div>
      </div>

      {/* --- OVERLAYS (Unchanged logic) --- */}
      
      {overlayMode === 'SAFETY_MENU' && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
           <GlassCard className="w-full max-w-lg max-h-[80vh] flex flex-col p-0 overflow-hidden bg-[#1e293b]">
             <div className="p-3 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h2 className="text-sm font-bold flex items-center gap-2 text-pink-300">
                  <i className="fa-solid fa-list-check"></i> {t.scenarios_title}
                </h2>
                <button onClick={() => setOverlayMode('NONE')} className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20"><i className="fas fa-times text-xs"></i></button>
             </div>
             <div className="p-3 overflow-y-auto grid grid-cols-3 gap-2">
               {GET_SAFETY_SCENARIOS(language).map((scenario) => (
                 <button 
                   key={scenario.label}
                   onClick={() => { handleUserInput(scenario.prompt); scheduleSafetyCheck(); }}
                   className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 transition-all active:scale-95 text-center h-24"
                 >
                   <i className={`fa-solid ${scenario.icon} text-xl text-pink-400/80`}></i>
                   <span className="text-[10px] font-medium text-gray-300 leading-tight">{scenario.label}</span>
                 </button>
               ))}
             </div>
           </GlassCard>
        </div>
      )}

      {overlayMode === 'EMERGENCY_MENU' && (
        <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
           <GlassCard className="w-full max-w-xs flex flex-col p-5 gap-4 border-red-500/30 shadow-[0_0_50px_rgba(220,38,38,0.2)]">
             <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-bold text-red-400 flex items-center gap-2">
                  <i className="fa-solid fa-triangle-exclamation"></i> {t.tools_title}
                </h2>
                <button onClick={() => setOverlayMode('NONE')} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20"><i className="fas fa-times"></i></button>
             </div>
             
             <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={toggleSiren}
                  className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all ${sirenActive ? 'bg-red-600 border-red-500 animate-pulse text-white' : 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20 text-red-200'}`}
                >
                   <i className={`fa-solid fa-bullhorn text-2xl ${sirenActive ? 'animate-bounce' : ''}`}></i>
                   <span className="text-[10px] font-bold uppercase">{sirenActive ? t.siren_stop : t.siren_loud}</span>
                </button>

                <button 
                  onClick={() => setOverlayMode('FAKE_CALL')}
                  className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-gray-200"
                >
                   <i className="fa-solid fa-phone text-2xl text-green-400"></i>
                   <span className="text-[10px] font-bold uppercase">{t.fake_call}</span>
                </button>

                <a 
                  href="tel:100" 
                  className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-gray-200"
                >
                   <i className="fa-solid fa-building-shield text-2xl text-blue-400"></i>
                   <span className="text-[10px] font-bold uppercase">{t.call_police}</span>
                </a>

                <button 
                  onClick={() => handleUserInput("I need help immediately.")}
                  className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-gray-200"
                >
                   <i className="fa-solid fa-robot text-2xl text-pink-400"></i>
                   <span className="text-[10px] font-bold uppercase">{t.ai_advice}</span>
                </button>
             </div>
           </GlassCard>
        </div>
      )}

      {overlayMode === 'FAKE_CALL' && (
        <div className="absolute inset-0 z-[60] bg-gray-900 flex flex-col items-center pt-24 pb-12 text-white animate-in slide-in-from-bottom duration-300">
           {!fakeCallActive ? (
             <>
               <div className="w-24 h-24 rounded-full bg-gray-700 flex items-center justify-center mb-6 shadow-2xl">
                 <i className="fa-solid fa-user text-5xl text-gray-400"></i>
               </div>
               <h2 className="text-3xl font-light mb-2">{t.mom}</h2>
               <p className="text-gray-400 mb-auto">{t.mobile}</p>
               <div className="w-full max-w-xs flex justify-between px-8 mb-12">
                  <div className="flex flex-col items-center gap-2">
                     <button onClick={() => setOverlayMode('NONE')} className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg active:scale-90 transition-all">
                       <i className="fa-solid fa-phone-slash text-2xl"></i>
                     </button>
                     <span className="text-sm">{t.decline}</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                     <button onClick={() => setFakeCallActive(true)} className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center shadow-lg animate-pulse active:scale-90 transition-all">
                       <i className="fa-solid fa-phone text-2xl"></i>
                     </button>
                     <span className="text-sm">{t.accept}</span>
                  </div>
               </div>
             </>
           ) : (
             <>
               <h2 className="text-3xl font-light mb-2">{t.mom}</h2>
               <p className="text-gray-400 mb-8">{formatTimer(fakeCallTimer)}</p>
               <div className="grid grid-cols-3 gap-6 mb-auto px-8 w-full max-w-sm">
                  <div className="flex flex-col items-center gap-2">
                     <button 
                       onClick={() => setIsMuted(!isMuted)}
                       className={`w-16 h-16 rounded-full flex items-center justify-center text-xl transition-all ${isMuted ? 'bg-white text-gray-900' : 'bg-white/10 text-white'}`}
                     >
                       <i className={`fa-solid ${isMuted ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
                     </button>
                     <span className="text-xs">{t.mute}</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 opacity-50">
                     <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-xl"><i className="fa-solid fa-grip"></i></div>
                     <span className="text-xs">{t.keypad}</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                     <button 
                        onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                        className={`w-16 h-16 rounded-full flex items-center justify-center text-xl transition-all ${isSpeakerOn ? 'bg-white text-gray-900' : 'bg-white/10 text-white'}`}
                      >
                       <i className={`fa-solid ${isSpeakerOn ? 'fa-volume-high' : 'fa-volume-low'}`}></i>
                     </button>
                     <span className="text-xs">{t.speaker}</span>
                  </div>
               </div>
               <button 
                 onClick={() => { setOverlayMode('NONE'); setFakeCallActive(false); }} 
                 className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center shadow-lg active:scale-90 transition-all mb-12"
               >
                  <i className="fa-solid fa-phone-slash text-2xl"></i>
               </button>
             </>
           )}
        </div>
      )}

    </div>
  );
};

export default App;