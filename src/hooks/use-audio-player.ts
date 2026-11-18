'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface SpeakOptions {
  /** Identifies what is playing, so a PlayButton can show stop for its own text. */
  id: string;
  /** Transcript language from /v1/voice/transcribe; picks the voice. */
  language?: 'en' | 'ar';
}

const LANG = { en: 'en-GB', ar: 'ar-AE' } as const;
/** Long replies are cut so reading aloud stays short (mockup speakText). */
const MAX_CHARS = 1500;

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined'
    ? window.speechSynthesis
    : null;
}

/**
 * Reads short replies aloud with the browser's speech synthesis (the backend contract has no speech endpoint).
 * One thing plays at a time; speak() stops whatever was playing. Respecting mute is the caller's job, because a
 * PlayButton press should still play when replies are muted.
 */
export function useAudioPlayer() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [supported, setSupported] = useState(false);
  const current = useRef<string | null>(null);

  useEffect(() => setSupported(!!synth()), []);

  const stop = useCallback(() => {
    current.current = null;
    setPlayingId(null);
    try {
      synth()?.cancel();
    } catch {
      // Nothing to stop.
    }
  }, []);

  const speak = useCallback(
    (text: string, { id, language = 'en' }: SpeakOptions): boolean => {
      const s = synth();
      const clean = text.trim().slice(0, MAX_CHARS);
      stop();
      if (!s || !clean) return false;
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = LANG[language];
      u.rate = 1.02;
      const done = () => {
        if (current.current === id) {
          current.current = null;
          setPlayingId(null);
        }
      };
      u.onend = done;
      u.onerror = done;
      current.current = id;
      setPlayingId(id);
      try {
        s.speak(u);
        return true;
      } catch {
        done();
        return false;
      }
    },
    [stop],
  );

  useEffect(() => stop, [stop]);

  return { speak, stop, playingId, supported };
}
