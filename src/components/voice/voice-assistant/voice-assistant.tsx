'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AgentTrace, TraceTrack, type AgentTraceStep } from '@/components/ui/agent-trace';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { AiOrb, SparkIcon } from '../ai-orb';
import { MicIcon } from '../mic-button';
import { MuteToggle } from '../mute-toggle';
import { PlayButton } from '../play-button';

export type VoiceState = 'idle' | 'listening' | 'thinking';

export interface VoiceAssistantProps {
  /** "Admin portal" */
  portalLabel: string;
  /** What the assistant can see, shown as the header pill. Defaults to portalLabel. */
  contextLabel?: string;
  state: VoiceState;
  /** What was heard or typed, shown in quotes. */
  heard?: string | null;
  /** The assistant's reply. */
  reply?: string | null;
  /** Agent that handled the command, e.g. "Policy agent": mono header with a green dot. Null: plain "Ask AI" header. */
  replyAgent?: string | null;
  /** Steps the command went through: "Completed N steps" pill above the reply. Hidden when empty. */
  replySteps?: readonly AgentTraceStep[];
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
  /** Centred popup over a blurred scrim (default) or in flow, for the demo page. */
  floating?: boolean;
}

function Working({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-2.5 font-mono text-[11.5px] font-medium text-agent-ink">
      <TraceTrack filled={5} live />
      <span>{children}</span>
    </div>
  );
}

const STATUS: Record<VoiceState, string> = {
  idle: 'Online · type or speak',
  listening: 'Listening',
  thinking: 'Working on it',
};

/** Keeps Tab inside the popup while it covers the page. */
function trapTab(e: KeyboardEvent<HTMLDivElement>) {
  if (e.key !== 'Tab') return;
  const items = Array.from(
    e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'),
  );
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

/** Ask AI popup (mockup .aimodal): orb header, dotted conversation area, suggestion cards, composer, mute. */
export function VoiceAssistant({
  portalLabel,
  contextLabel,
  state,
  heard,
  reply,
  replyAgent,
  replySteps,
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
  const inputRef = useRef<HTMLInputElement>(null);
  const listening = state === 'listening';
  const busy = state !== 'idle';

  useEffect(() => {
    if (floating) inputRef.current?.focus({ preventScroll: true });
  }, [floating]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    setText('');
    onCommand(t);
  };

  const empty = !listening && !busy && !heard && !reply && !error;

  const panel = (
    <div
      role="dialog"
      aria-labelledby={titleId}
      aria-modal={floating || undefined}
      onKeyDown={floating ? trapTab : undefined}
      className={cn(
        'flex flex-col overflow-hidden rounded-sheet border border-float-border bg-float text-ink shadow-float',
        floating
          ? 'fixed left-1/2 top-1/2 z-dialog h-[min(720px,calc(100vh-40px))] w-[min(860px,calc(100vw-40px))] -translate-x-1/2 -translate-y-1/2 bar:h-[calc(100dvh-20px)] bar:w-[calc(100vw-20px)]'
          : 'h-[560px] w-full',
      )}
    >
      <header className="flex items-center gap-3 border-b border-line-2 py-3.5 pe-4.5 ps-5">
        <AiOrb state={state} />
        <div className="min-w-0">
          <h2 id={titleId} className="font-display text-section font-extrabold tracking-[-0.02em]">
            Ask AI
          </h2>
          <div
            className={cn(
              "mt-0.5 flex items-center gap-1.5 text-caption before:h-[7px] before:w-[7px] before:rounded-full before:content-['']",
              listening ? 'text-danger before:bg-danger' : busy ? 'text-primary before:bg-primary' : 'text-muted before:bg-success-bright',
            )}
          >
            {STATUS[state]}
          </div>
        </div>
        <span className="ms-2.5 min-w-0 truncate rounded-full border border-line-2 bg-sunk px-[11px] py-[5px] text-caption text-muted narrow:hidden">
          {contextLabel ?? portalLabel}
        </span>
        <div className="ms-auto flex items-center gap-2">
          <MuteToggle muted={muted} onToggle={onToggleMute} disabled={muteDisabled} />
          <Button iconOnly onClick={onClose} aria-label="Close" title="Close (Esc)">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </Button>
        </div>
      </header>

      <div
        className="min-h-0 flex-1 overflow-y-auto bg-sunk px-8 py-7 bar:px-3.5 bar:py-5"
        style={{
          backgroundImage: 'radial-gradient(color-mix(in srgb, var(--primary) 16%, transparent) 1px, transparent 1.3px)',
          backgroundSize: '22px 22px',
        }}
        aria-live="polite"
      >
        {empty && (
          <div className="mx-auto flex max-w-[640px] flex-col items-center text-center">
            <AiOrb size="hero" />
            <h3 className="mb-1.5 mt-5.5 font-display text-hero font-extrabold">How can I help?</h3>
            <p className="mb-5.5 text-muted">
              {canSpeak ? 'Speak or type.' : 'Type a command below.'} Anything you can click in this portal, you can ask for here.
            </p>
            <div className="grid w-full grid-cols-2 gap-2.5 bar:grid-cols-1">
              {suggestions.slice(0, 6).map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={busy}
                  onClick={() => onCommand(s)}
                  className="group flex min-h-touch items-center gap-2.5 rounded-inner border border-line bg-surface p-3 text-start text-meta font-semibold text-ink shadow-card transition hover:-translate-y-px hover:border-primary-line disabled:opacity-45"
                >
                  <span className="grid h-[30px] w-[30px] flex-none place-items-center rounded-btn-sm bg-primary-soft text-primary">
                    <SparkIcon size={15} />
                  </span>
                  <span className="min-w-0 flex-1">{s}</span>
                  <span aria-hidden="true" className="text-muted opacity-50 group-hover:text-primary group-hover:opacity-100 rtl:-scale-x-100">
                    →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
        {listening && <Working>Listening… pause when you’re done</Working>}
        {state === 'thinking' && <Working>Working on it…</Working>}
        {heard && (
          <div className="mb-4 ms-auto mt-3 w-fit max-w-[78%] rounded-bubble rounded-se-tag border border-line bg-surface px-4 py-3 font-medium shadow-card">
            “{heard}”
          </div>
        )}
        {reply && !listening && (
          <div className="flex max-w-[86%] items-start gap-3 bar:max-w-full">
            <span aria-hidden="true" className="paint-mark grid h-9 w-9 flex-none place-items-center rounded-control text-white shadow-mark">
              <SparkIcon size={18} />
            </span>
            <div className="min-w-0 flex-1 rounded-bubble rounded-ss-tag border border-ai-bubble-border bg-ai-bubble px-4.5 pb-4 pt-3.5 text-ui shadow-card">
              <div className="mb-2 flex items-center gap-2">
                {replyAgent ? (
                  <b className="flex items-center gap-[7px] font-mono text-[11.5px] font-semibold leading-[1.2] tracking-[0.02em] text-primary before:h-[7px] before:w-[7px] before:rounded-full before:bg-success-bright before:shadow-[0_0_0_3px_color-mix(in_srgb,var(--success-bright)_18%,transparent)] before:content-['']">
                    {replyAgent}
                  </b>
                ) : (
                  <b className="font-display text-body font-heading">Ask AI</b>
                )}
                {canPlay && <PlayButton playing={replyPlaying} onToggle={onToggleReplyPlay} className="ms-auto" />}
              </div>
              {replySteps && replySteps.length > 0 && <AgentTrace steps={[...replySteps]} live={false} variant="steps" />}
              <p>{reply}</p>
            </div>
          </div>
        )}
        {confirmPrompt && !busy && (
          <div className="ms-11 mt-2.5 flex flex-wrap items-center gap-2" role="group" aria-label="Confirm">
            <Button size="sm" variant="primary" onClick={() => onCommand('yes')}>
              Yes
            </Button>
            <Button size="sm" onClick={() => onCommand('no')}>
              No
            </Button>
            <span className="text-small text-muted">or say “yes” or “no”</span>
          </div>
        )}
        {error && <p className="mt-2.5 text-small font-semibold text-danger">{error}</p>}
      </div>

      <div className="border-t border-line-2 bg-surface px-5 pb-4.5 pt-2.5 bar:px-3">
        {!empty && suggestions.length > 0 && (
          <div className="flex items-center gap-[7px] overflow-x-auto pb-2.5 pt-0.5">
            <span className="flex-none font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">Try saying</span>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                disabled={busy}
                onClick={() => onCommand(s)}
                className="flex-none whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1.5 text-caption font-semibold text-ink-2 transition-colors hover:border-primary-line hover:bg-primary-soft hover:text-primary disabled:opacity-45"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <form className="rounded-bubble border border-line bg-surface p-2.5 shadow-card focus-within:border-primary focus-within:shadow-focus" onSubmit={submit}>
          <div className="flex items-center gap-2.5 px-2 pb-2.5 pt-1.5">
            <span className="text-primary">
              <SparkIcon size={17} />
            </span>
            <input
              ref={inputRef}
              className="min-w-0 flex-1 border-0 bg-transparent text-body text-ink outline-none placeholder:text-muted focus-visible:outline-none"
              placeholder="Type a command. AI will handle the rest"
              aria-label="Type a command"
              autoComplete="off"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-line-2 pt-2">
            {canSpeak && (
              <button
                type="button"
                onClick={onMic}
                disabled={state === 'thinking'}
                className={cn(
                  'inline-flex min-h-touch items-center gap-1.5 rounded-full border px-3.5 text-ui font-semibold transition-colors disabled:opacity-45',
                  listening
                    ? 'border-danger bg-danger text-white animate-ring motion-reduce:animate-none'
                    : 'border-primary-line bg-primary-soft text-primary hover:border-primary',
                )}
              >
                <MicIcon size={16} />
                {listening ? 'Stop' : 'Speak'}
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              aria-label="Go"
              title="Send"
              className="paint-primary grid h-touch w-touch place-items-center rounded-full border-0 text-primary-action-ink shadow-primary disabled:opacity-45"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </form>
        {!canSpeak && <p className="mt-2 text-small text-muted">Speaking needs a browser with microphone access. Typed commands work everywhere.</p>}
        <p className="mt-2 text-label text-muted">{muted ? 'Voice replies are muted' : 'Replies are read aloud'}</p>
      </div>
    </div>
  );

  if (!floating) return panel;
  return (
    <>
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-scrim bg-scrim backdrop-blur-sm" />
      {panel}
    </>
  );
}
