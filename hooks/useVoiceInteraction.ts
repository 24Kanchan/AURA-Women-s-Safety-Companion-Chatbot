import { useState, useEffect, useRef, useCallback } from 'react';
import { LanguageCode } from '../types';

interface UseVoiceInteractionProps {
  onInputComplete: (text: string) => void;
  language: LanguageCode;
}

export const useVoiceInteraction = ({ onInputComplete, language }: UseVoiceInteractionProps) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis>(window.speechSynthesis);
  
  const onInputCompleteRef = useRef(onInputComplete);

  useEffect(() => {
    onInputCompleteRef.current = onInputComplete;
  }, [onInputComplete]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language; 

      recognition.onstart = () => {
        setIsListening(true);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript && transcript.trim()) {
            onInputCompleteRef.current(transcript);
        }
      };

      recognition.onerror = (event: any) => {
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          console.error("Speech recognition error:", event.error);
        }
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      synthesisRef.current.cancel();
    };
  }, [language]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
        alert("Voice recognition is not supported in this browser.");
        return;
    }
    if (isListening) {
        recognitionRef.current.stop();
        return;
    }
    synthesisRef.current.cancel();
    setIsSpeaking(false);
    try {
      recognitionRef.current.start();
    } catch(e) {
      console.warn("Recognition start error:", e);
    }
  }, [isListening]);

  const speak = useCallback((text: string) => {
    if (!text) return;
    
    synthesisRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    
    // Voice Selection Logic
    const voices = synthesisRef.current.getVoices();
    let preferredVoice = null;

    if (language === 'hi-IN') {
        // Hindi Female preference
        preferredVoice = voices.find(v => (v.lang === 'hi-IN' || v.lang === 'hi') && (v.name.includes('Google') || v.name.includes('Lekha') || v.name.includes('Female')));
        if (!preferredVoice) preferredVoice = voices.find(v => v.lang === 'hi-IN');
    } else if (language === 'mr-IN') {
        // Marathi Female preference (often rare, fallback to Hindi Female or generic)
        preferredVoice = voices.find(v => (v.lang === 'mr-IN' || v.lang === 'mr') && (v.name.includes('Google') || v.name.includes('Female')));
        if (!preferredVoice) preferredVoice = voices.find(v => v.lang === 'mr-IN');
        if (!preferredVoice) preferredVoice = voices.find(v => v.lang === 'hi-IN' && v.name.includes('Google')); // Fallback to Hindi Google Voice which sounds natural
    } else {
        // English Female preference
        // 1. Google US English (Standard Female)
        // 2. Microsoft Zira (Standard Windows Female)
        // 3. Samantha (Mac Female)
        // 4. Any "Female" tagged voice
        preferredVoice = voices.find(v => v.name === 'Google US English');
        if (!preferredVoice) preferredVoice = voices.find(v => v.name.includes('Zira'));
        if (!preferredVoice) preferredVoice = voices.find(v => v.name.includes('Samantha'));
        if (!preferredVoice) preferredVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Google')));
    }
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthesisRef.current.speak(utterance);
  }, [language]);

  const stopSpeaking = useCallback(() => {
      synthesisRef.current.cancel();
      setIsSpeaking(false);
  }, []);

  return {
    isListening,
    isSpeaking,
    startListening,
    speak,
    stopSpeaking
  };
};