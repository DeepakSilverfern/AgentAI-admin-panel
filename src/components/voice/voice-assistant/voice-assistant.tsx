'use client';

import { useId, useState, type FormEvent } from 'react';
import { TraceTrack } from '@/components/ui/agent-trace';
import { Button } from '@/components/ui/button';
import { Chip, ChipGroup } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { PlayButton } from '../play-button';

export type VoiceState = 'idle' | 'listening' | 'thinking';

export interface VoiceAssistantProps {
  /** "Admin portal" */
  portalLabel: string;
  state: VoiceState;
  /** What was heard or typed, shown in quotes. */
  heard?: string | null;
  /** The assistant's reply. */
  reply?: string | null;
  error?: string | null;
  /** Set when the next command must confirm: shows Yes / No. */
  confirmPrompt?: string | null;
  /** Microphone recording is available in this browser. */
  canSpeak: boolean;
  suggestions: readonly string[];
  muted: boolean;
  onToggleMute: () => void;
  muteDisabled?: boolean;
  /** Reading the reply aloud now. */
  replyPlaying: boolean;
  /** Speech synthesis is available: shows the reply's play button. */
  canPlay: boolean;
  onToggleReplyPlay: () => void;
  onClose: () => void;
  /** Start or stop recording. */
  onMic: () => void;
  /** A typed command, a suggestion, or "yes" / "no" for a confirmation. */
  onCommand: (text: string) => void;
  /** Positioned above the mic button (default) or in flow, for the demo page. */
  floating?: boolean;
}

function Working({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-2.5 text-small font-semibold text-agent-ink">
      <TraceTrack filled={5} live />
      <span>{children}</span>
    </div>
  );
}

/** Voice assistant panel (mockup drawVoice): listen, show what was heard and the reply, suggestions, mute. */
export function VoiceAssistant({
  portalLabel,
  state,
  heard,
  reply,
  error,
  confirmPrompt,
  canSpeak,
  suggestions,
  muted,
  onToggleMute,
  muteDisabled,
  replyPlaying,
  canPlay,
  onToggleReplyPlay,
  onClose,
  onMic,
  onCommand,
  floating = true,
}: VoiceAssistantProps) {
  const [text, setText] = useState('');
  const titleId = useId();
  const listening = state === 'listening';
  const busy = state !== 'idle';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    setText('');
    onCommand(t);
  };

  const empty = !listening && !busy && !heard && !reply && !error;

  return (
    <div
      role="dialog"
      aria-labelledby={titleId}
      className={cn(
        'overflow-y-auto rounded-sheet border border-float-border bg-float p-4 text-ink shadow-float',
        floating &&
          'fixed bottom-[calc(92px+env(safe-area-inset-bottom,0px))] end-5.5 z-voice max-h-[calc(100vh-150px)] w-[min(400px,calc(100%-24px))] narrow:end-3',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 id={titleId} className="font-display text-brand font-heading">
            Voice assistant
          </h2>
          <div className="text-small text-muted">{portalLabel}</div>
        </div>
        <Button size="sm" onClick={onClose}>
          Close
        </Button>
      </div>

      <div className="my-3 min-h-[22px]" aria-live="polite">
        {listening && <Working>Listening… pause when you’re done</Working>}
        {state === 'thinking' && <Working>Working on it…</Working>}
        {heard && <p className="my-2 text-panel font-semibold">“{heard}”</p>}
        {reply && !listening && (
          <div className="flex items-start gap-2 rounded-inner bg-primary-soft px-3 py-2.5 text-ui">
            <p className="flex-1">{reply}</p>
            {canPlay && <PlayButton playing={replyPlaying} onToggle={onToggleReplyPlay} />}
          </div>
        )}
        {confirmPrompt && !busy && (
          <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="Confirm">
            <Button size="sm" variant="primary" onClick={() => onCommand('yes')}>
              Yes
            </Button>
            <Button size="sm" onClick={() => onCommand('no')}>
              No
            </Button>
            <span className="text-small text-muted">or say “yes” or “no”</span>
          </div>
        )}
        {error && <p className="mt-2 text-small text-danger">{error}</p>}
        {empty && (
          <p className="text-small text-muted">
            {canSpeak ? 'Tap the microphone and speak, or type below.' : 'Type a command below.'} Everything you can click in this portal, you can ask
            for here.
          </p>
        )}
      </div>

      <form className="flex items-center gap-2" onSubmit={submit}>
        {canSpeak && (
          <Button size="sm" variant={listening ? 'danger' : 'primary'} onClick={onMic} disabled={state === 'thinking'}>
            {listening ? 'Stop' : 'Speak'}
          </Button>
        )}
        <Input
          className="min-w-0 flex-1"
          placeholder="Type a command"
          aria-label="Type a command"
          autoComplete="off"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button size="sm" type="submit" disabled={busy}>
          Go
        </Button>
      </form>
      {!canSpeak && <p className="mt-2 text-small text-muted">Speaking needs a browser with microphone access. Typed commands work everywhere.</p>}

      <div className="mt-3 text-small font-semibold text-muted">Try saying</div>
      <ChipGroup className="mt-1.5">
        {suggestions.map((s) => (
          <Chip key={s} className="text-caption" disabled={busy} onClick={() => onCommand(s)}>
            {s}
          </Chip>
        ))}
      </ChipGroup>

      <div className="mt-3 flex items-center justify-between gap-2 font-medium text-muted">
        <span>{muted ? 'Voice replies are muted' : 'Replies are read aloud'}</span>
        <Button size="sm" aria-pressed={muted} pressedTone="danger" onClick={onToggleMute} disabled={muteDisabled}>
          {muted ? 'Unmute' : 'Mute'}
        </Button>
      </div>
    </div>
  );
}
