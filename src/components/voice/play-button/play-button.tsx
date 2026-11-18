import { cn } from '@/lib/cn';

export interface PlayButtonProps {
  /** This message is being read aloud: shows stop. */
  playing: boolean;
  onToggle: () => void;
  disabled?: boolean;
  className?: string;
}

/** Round 28px play / stop button that reads a message aloud (design-tokens: Chat). */
export function PlayButton({ playing, onToggle, disabled, className }: PlayButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-label={playing ? 'Stop reading' : 'Read this aloud'}
      title={playing ? 'Stop' : 'Play'}
      aria-pressed={playing}
      className={cn(
        'inline-grid h-play w-play shrink-0 place-items-center rounded-full border transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-45',
        playing ? 'paint-primary border-transparent text-primary-action-ink' : 'border-btn-border bg-btn text-ink hover:border-btn-hover',
        className,
      )}
    >
      {playing ? (
        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      )}
    </button>
  );
}
