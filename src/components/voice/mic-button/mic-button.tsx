import { cn } from '@/lib/cn';

export interface MicButtonProps {
  /** Recording: danger colour with a pulsing ring. */
  listening: boolean;
  onClick: () => void;
  /** Positioned in the page corner (default) or in flow, for the demo page. */
  floating?: boolean;
}

export function MicIcon({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0014 0M12 18v3" />
    </svg>
  );
}

/** Floating 58px round mic button, bottom-right (design-tokens: Voice). Opens the assistant or stops listening. */
export function MicButton({ listening, onClick, floating = true }: MicButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={listening ? 'Stop listening' : 'Open voice assistant'}
      title="Voice assistant"
      className={cn(
        'grid h-fab w-fab place-items-center rounded-full border-0 shadow-fab hover:brightness-110',
        floating && 'fixed bottom-[calc(22px+env(safe-area-inset-bottom,0px))] end-5.5 z-voice narrow:end-3.5',
        listening
          ? 'bg-danger text-white animate-ring motion-reduce:animate-none'
          : 'paint-primary text-primary-action-ink',
      )}
    >
      <MicIcon />
    </button>
  );
}
