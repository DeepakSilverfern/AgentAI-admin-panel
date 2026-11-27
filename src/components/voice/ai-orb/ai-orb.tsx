import { cn } from '@/lib/cn';

export type AiOrbState = 'idle' | 'listening' | 'thinking';
export type AiOrbSize = 'sm' | 'md' | 'fab' | 'hero';

export interface AiOrbProps {
  state?: AiOrbState;
  size?: AiOrbSize;
  className?: string;
}

const sizes: Record<AiOrbSize, { box: string; icon: number }> = {
  sm: { box: 'h-8 w-8', icon: 15 },
  md: { box: 'h-10 w-10', icon: 18 },
  fab: { box: 'h-[42px] w-[42px]', icon: 19 },
  hero: { box: 'h-[92px] w-[92px] shadow-float', icon: 40 },
};

export function SparkIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
      <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
    </svg>
  );
}

/** The AI's face (mockup .aorb): blue radial orb with a spark; danger while listening, pulsing while working. Decorative. */
export function AiOrb({ state = 'idle', size = 'md', className }: AiOrbProps) {
  const s = sizes[size];
  return (
    <span
      aria-hidden="true"
      data-state={state}
      className={cn(
        'relative grid flex-none place-items-center rounded-full text-white',
        s.box,
        state === 'listening' ? 'bg-danger animate-ring motion-reduce:animate-none' : 'paint-orb shadow-fab',
        state === 'thinking' && 'animate-seg-pulse motion-reduce:animate-none',
        className,
      )}
    >
      <SparkIcon size={s.icon} />
    </span>
  );
}
