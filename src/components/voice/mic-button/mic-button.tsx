import { cn } from '@/lib/cn';
import { AiOrb } from '../ai-orb';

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

/**
 * Floating "Ask AI · Type or speak" pill, bottom-right (mockup .aifab): navy pill, AI orb, mic.
 * Opens the assistant (or starts listening), or stops listening.
 */
export function MicButton({ listening, onClick, floating = true }: MicButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={listening ? 'Stop listening' : 'Ask AI: type or speak'}
      title={listening ? 'Stop listening' : 'Ask AI'}
      className={cn(
        'flex min-h-touch items-center gap-[11px] rounded-full border-2 py-[7px] pe-2 ps-[7px] text-start text-white shadow-float transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0',
        floating &&
          'fixed bottom-7 end-7 z-voice bar:bottom-[calc(86px+env(safe-area-inset-bottom,0px))] bar:end-4',
        listening ? 'border-danger bg-danger animate-ring motion-reduce:animate-none' : 'border-primary bg-navy',
      )}
    >
      <AiOrb size="fab" />
      <span className="flex flex-col pe-1">
        <b className="font-display text-card font-extrabold leading-[1.1] tracking-[-0.01em]">{listening ? 'Listening' : 'Ask AI'}</b>
        <small className={cn('mt-0.5 text-count', listening ? 'text-white' : 'text-navy-mute', 'bar:hidden')}>
          {listening ? 'Tap to stop' : 'Type or speak'}
        </small>
      </span>
      <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full border border-nav-hover bg-nav-hover">
        <MicIcon size={19} />
      </span>
    </button>
  );
}
