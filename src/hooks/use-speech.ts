'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Language } from '@/lib/types';

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSynthesis, setSpeechSynthesis] = useState<SpeechSynthesis | null>(
    null
  );

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSpeechSynthesis(window.speechSynthesis);
    }
  }, []);

  const speak = useCallback(
    (text: string, lang: Language = 'en-US') => {
      if (!speechSynthesis || isSpeaking) return;

      speechSynthesis.cancel(); // Cancel any previous speech

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      speechSynthesis.speak(utterance);
    },
    [speechSynthesis, isSpeaking]
  );

  const cancel = useCallback(() => {
     if (!speechSynthesis) return;
     speechSynthesis.cancel();
     setIsSpeaking(false);
  }, [speechSynthesis])

  return { speak, cancel, isSpeaking };
}
