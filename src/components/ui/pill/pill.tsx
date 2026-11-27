import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type PillTone = 'neutral' | 'info' | 'success' | 'danger' | 'warning' | 'agent' | 'sample';

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: PillTone;
}

// Size and weight live with the tone: agent and sample pills use their own type (no class merging in cn).
const tones: Record<PillTone, string> = {
  neutral: 'bg-sunk border-line text-ink-2 px-2.5 text-label font-strong',
  info: 'bg-pill-info text-pill-info-ink border-transparent px-2.5 text-label font-strong',
  success: 'bg-pill-success text-pill-success-ink border-transparent px-2.5 text-label font-strong',
  danger: 'bg-pill-danger text-pill-danger-ink border-transparent px-2.5 text-label font-strong',
  warning: 'bg-pill-warning text-pill-warning-ink border-transparent px-2.5 text-label font-strong',
  agent:
    "bg-pill-agent text-pill-agent-ink border-transparent px-[9px] font-mono text-[11px] font-medium leading-[1.4] tracking-[0.02em] before:h-1.5 before:w-1.5 before:flex-none before:rounded-full before:bg-success-bright before:shadow-[0_0_0_2px_color-mix(in_srgb,var(--success-bright)_25%,transparent)] before:content-['']",
  sample: 'bg-transparent border-dashed border-line text-muted px-2.5 text-[11.5px] font-medium',
};

/** Status pill. tone="agent" (navy, mono, live dot) for anything an AI agent did; "warning" for waiting / due soon; "sample" marks demo figures. */
export function Pill({ tone = 'neutral', className, ...rest }: PillProps) {
  return (
    <span className={cn('inline-flex items-center gap-[5px] whitespace-nowrap rounded-full border py-[3px]', tones[tone], className)} {...rest} />
  );
}

/** "<Agent> agent" pill, as on approvals and the activity feed. */
export function AgentPill({ agent, suffix = false }: { agent: string; suffix?: boolean }) {
  return <Pill tone="agent">{suffix ? `${agent} agent` : agent}</Pill>;
}
