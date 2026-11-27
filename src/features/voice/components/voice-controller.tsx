'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { MicButton } from '@/components/voice/mic-button';
import { VoiceAssistant, type VoiceState } from '@/components/voice/voice-assistant';
import { useAudioPlayer } from '@/hooks/use-audio-player';
import { RecorderError, useVoiceRecorder, type RecorderErrorCode } from '@/hooks/use-voice-recorder';
import { ApiError } from '@/lib/api/api-error';
import { destination, screenContext } from '../client-actions';
import type { AgentTraceStep } from '@/components/ui/agent-trace';
import { useTranscribe, useVoiceCommand, type VoiceAction } from '../hooks/use-voice';
import { traceSteps } from '../trace-steps';

/** Admin suggestions from the mockup (VSUG.admin). */
export const ADMIN_SUGGESTIONS = [
  'What’s waiting for me?',
  'Approve the pet exception',
  'Approve all',
  'Pause the visitor agent',
  'Which tasks are at risk today?',
  'Set max dog weight to 35',
  'Read the pool rules sample',
  'Mark flagged points resolved',
  'Publish the draft',
  'Open the audit log',
] as const;

const REPLY_ID = 'voice-reply';

const RECORDER_ERRORS: Record<RecorderErrorCode, string> = {
  unsupported: 'This browser can’t record. Type your command instead.',
  not_granted: 'Microphone access is off for this page. Type your command instead.',
  no_device: 'No microphone found. Type your command instead.',
  failed: 'Couldn’t start listening. Type your command instead.',
};

/** Friendly copy for the HTTP errors the voice endpoints document; otherwise the backend's message. */
function voiceError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 403) return 'Voice commands aren’t available for your role here.';
    if (err.status === 413) return 'That was too long. Keep it under a minute.';
    if (err.status === 422) return 'Couldn’t make out that recording. Try again or type your command.';
    if (err.status === 429) return 'Too many voice commands. Wait a moment and try again.';
    if (err.status === 503) return 'Voice isn’t available right now. Type your command instead.';
    return err.message;
  }
  return err instanceof Error ? err.message : 'Something went wrong running that command.';
}

export interface VoiceControllerProps {
  muted: boolean;
  onToggleMute: () => void;
  muteDisabled?: boolean;
  suggestions?: readonly string[];
}

/**
 * The admin portal's voice assistant (mockup drawVoice / runVoice): records, transcribes, sends the command with
 * the current screen, shows and reads the reply (unless muted), then runs the returned client actions with the
 * router. Confirmations ("Approve ...?") are answered by the next command, spoken or typed, or Yes / No.
 */
export function VoiceController({ muted, onToggleMute, muteDisabled, suggestions = ADMIN_SUGGESTIONS }: VoiceControllerProps) {
  const router = useRouter();
  const qc = useQueryClient();
  const recorder = useVoiceRecorder();
  const player = useAudioPlayer();
  const { mutateAsync: transcribeAudio } = useTranscribe();
  const { mutateAsync: sendCommand } = useVoiceCommand();
  const { speak, stop: stopSpeech } = player;
  const { record, stop: stopRecording } = recorder;

  const [open, setOpen] = useState(false);
  const [state, setState] = useState<VoiceState>('idle');
  const [heard, setHeard] = useState<string | null>(null);
  const [reply, setReply] = useState<string | null>(null);
  const [replyAgent, setReplyAgent] = useState<string | null>(null);
  const [replySteps, setReplySteps] = useState<AgentTraceStep[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [confirmPrompt, setConfirmPrompt] = useState<string | null>(null);
  const language = useRef<'en' | 'ar'>('en');
  // Read inside async callbacks, where the props from the render that started them may be stale.
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const openRef = useRef(open);
  openRef.current = open;

  const go = useCallback(
    (actions: readonly VoiceAction[]) => {
      const href = destination(actions);
      if (!href) return;
      const target = new URL(href, window.location.origin);
      const here = window.location;
      if (target.pathname === here.pathname && target.search === here.search) {
        if (target.hash && target.hash !== here.hash) window.location.hash = target.hash;
        else if (target.hash) document.getElementById(decodeURIComponent(target.hash.slice(1)))?.scrollIntoView?.({ block: 'start' });
        return;
      }
      router.push(href);
    },
    [router],
  );

  const run = useCallback(
    async (text: string) => {
      setOpen(true);
      setHeard(text);
      setReply(null);
      setReplyAgent(null);
      setReplySteps([]);
      setError(null);
      setState('thinking');
      stopSpeech();
      try {
        const ctx = screenContext(window.location.pathname, new URLSearchParams(window.location.search));
        const result = await sendCommand({ text, screenContext: ctx });
        setReply(result.reply);
        // Shown like resident chat agent messages: "<short> agent" and "Completed N steps".
        setReplyAgent(result.agent ? `${result.agent.short} agent` : null);
        setReplySteps(traceSteps(result.trace ?? []));
        setConfirmPrompt(result.status === 'needs_confirmation' ? (result.confirmation?.prompt ?? result.reply) : null);
        if (result.error && result.error.message !== result.reply) setError(result.error.message);
        // The backend changed something: refresh what's on screen now rather than waiting for its socket event.
        if (result.status === 'done') void qc.invalidateQueries();
        go(result.actions);
        if (!mutedRef.current && openRef.current) speak(result.reply, { id: REPLY_ID, language: language.current });
      } catch (err) {
        setError(voiceError(err));
      } finally {
        setState('idle');
      }
    },
    [sendCommand, go, speak, stopSpeech, qc],
  );

  const listen = useCallback(async () => {
    setOpen(true);
    setError(null);
    setReply(null);
    setReplyAgent(null);
    setReplySteps([]);
    setHeard(null);
    stopSpeech();
    setState('listening');
    let audio: Blob | null;
    try {
      audio = await record();
    } catch (err) {
      setState('idle');
      setError(err instanceof RecorderError ? RECORDER_ERRORS[err.code] : RECORDER_ERRORS.failed);
      return;
    }
    if (!openRef.current) return setState('idle');
    if (!audio) {
      setState('idle');
      setReply('I didn’t hear anything. Tap Speak and try again.');
      return;
    }
    setState('thinking');
    try {
      const t = await transcribeAudio(audio);
      language.current = t.language;
      if (!t.text.trim()) {
        setState('idle');
        setReply('I didn’t hear anything. Tap Speak and try again.');
        return;
      }
      await run(t.text.trim());
    } catch (err) {
      setState('idle');
      setError(voiceError(err));
    }
  }, [record, run, stopSpeech, transcribeAudio]);

  const onMic = () => {
    if (state === 'listening') recorder.stop();
    else if (state === 'idle') void listen();
  };

  const onFab = () => {
    if (state === 'listening') recorder.stop();
    else if (!open && recorder.supported) void listen();
    else setOpen(true);
  };

  const close = useCallback(() => {
    stopRecording();
    stopSpeech();
    setOpen(false);
  }, [stopRecording, stopSpeech]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  // Muting mid-reply stops it.
  useEffect(() => {
    if (muted) stopSpeech();
  }, [muted, stopSpeech]);

  return (
    <>
      {open && (
        <VoiceAssistant
          portalLabel="Admin portal"
          contextLabel="Approvals, agents, maintenance and policies"
          state={state}
          heard={heard}
          reply={reply}
          replyAgent={replyAgent}
          replySteps={replySteps}
          error={error}
          confirmPrompt={confirmPrompt}
          canSpeak={recorder.supported}
          suggestions={suggestions}
          muted={muted}
          onToggleMute={onToggleMute}
          muteDisabled={muteDisabled}
          canPlay={player.supported}
          replyPlaying={player.playingId === REPLY_ID}
          onToggleReplyPlay={() =>
            player.playingId === REPLY_ID ? player.stop() : reply && player.speak(reply, { id: REPLY_ID, language: language.current })
          }
          onClose={close}
          onMic={onMic}
          onCommand={(t) => void run(t)}
        />
      )}
      <MicButton listening={state === 'listening'} onClick={onFab} />
    </>
  );
}
