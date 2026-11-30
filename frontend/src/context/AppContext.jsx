import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { translate, SPEECH_LANG_MAP } from '../i18n';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [preferences, setPreferences] = useState({
    language: 'en',
    text_size: 'medium',
    patient_name: '',
    high_contrast: 'false',
    notifications_enabled: 'true',
    voice_enabled: 'true',
  });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [voices, setVoices] = useState([]);
  const audioRef = useRef(null);

  useEffect(() => {
    axios.get('/api/settings').then(r => {
      if (r.data?.preferences) setPreferences(prev => ({ ...prev, ...r.data.preferences }));
    }).catch(() => {});
    axios.get('/api/notifications').then(r => setNotifications(r.data.notifications || [])).catch(() => {});

    if ('speechSynthesis' in window) {
      const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
      loadVoices();
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    }
  }, []);

  const updatePreference = async (key, value) => {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);
    await axios.patch('/api/settings', { [key]: value }).catch(() => {});
  };

  const lang = preferences.language || 'en';
  const speechLang = SPEECH_LANG_MAP[lang] || 'en-IN';

  const t = useCallback((key, params) => translate(lang, key, params), [lang]);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  const playBackendTts = useCallback((text, { onStart, onEnd, onError } = {}) => {
    try {
      const url = `/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text)}`;
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onplay = () => onStart?.();
      audio.onended = () => {
        audioRef.current = null;
        onEnd?.();
      };
      audio.onerror = () => {
        audioRef.current = null;
        onError?.();
      };
      onStart?.();
      audio.play().catch(() => {
        audioRef.current = null;
        onError?.();
      });
      return true;
    } catch {
      onError?.();
      return false;
    }
  }, [lang]);

  const speak = useCallback((text, { onStart, onEnd, onError } = {}) => {
    if (!text) {
      onError?.();
      return false;
    }
    stopSpeaking();

    const availableVoices = voices.length > 0 ? voices : ('speechSynthesis' in window ? window.speechSynthesis.getVoices() : []);
    const shortLang = speechLang.split('-')[0].toLowerCase();
    const matchedVoice =
      availableVoices.find(v => v.lang.toLowerCase() === speechLang.toLowerCase()) ||
      availableVoices.find(v => v.lang.toLowerCase().startsWith(shortLang));

    // If a native voice for this language is installed (or it's English), use browser TTS,
    // otherwise fall back to backend TTS so Telugu/Hindi always speak clearly.
    if (matchedVoice && 'speechSynthesis' in window) {
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = speechLang;
      utt.voice = matchedVoice;
      utt.rate = 0.92;
      utt.pitch = 1;

      const startedAt = Date.now();
      if (onStart) utt.onstart = onStart;
      utt.onend = () => {
        // Guard against silent 0ms completion on unsupported voices
        if (Date.now() - startedAt < 120 && lang !== 'en') {
          playBackendTts(text, { onStart, onEnd, onError });
        } else {
          onEnd?.();
        }
      };
      utt.onerror = () => {
        playBackendTts(text, { onStart, onEnd, onError });
      };

      window.speechSynthesis.speak(utt);
      return true;
    }

    return playBackendTts(text, { onStart, onEnd, onError });
  }, [voices, speechLang, lang, stopSpeaking, playBackendTts]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <AppContext.Provider value={{
      preferences,
      updatePreference,
      lang,
      speechLang,
      t,
      speak,
      stopSpeaking,
      notifications,
      setNotifications,
      unreadCount,
      loading,
      setLoading,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
