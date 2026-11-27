'use client';

import { cn } from '@/lib/cn';
import { AGENT_STAGES, stageIndex, stageLabel } from './stages';

export interface AgentTraceStep {
  stage: string;
  text: string;
  /** The step failed: shown in danger (steps variant). */
  error?: boolean;
  /** Source this step used, shown under it (steps variant). */
  source?: string | null;
}

export interface AgentTraceProps {
  steps: AgentTraceStep[];
  /** Policy or data source the agent used, e.g. "Community Handbook v3.2, §7.1". */
  source?: string | null;
  /** True while the run is in progress: segments pulse left to right and the current stage is shown. */
  live: boolean;
  /** Summary text when finished. */
  summary?: string;
  /**
   * Finished look. track: five segments + mono summary, dashed details box (design-tokens: Agent trace).
   * steps: green "✓ Completed N steps" pill that opens a step list with a connector (redesign .trace.steps2).
   */
  variant?: 'track' | 'steps';
  className?: string;
}

/** Number of segments to fill: furthest known stage reached, else one per step. */
function reached(steps: AgentTraceStep[]): number {
  const known = steps.map((s) => stageIndex(s.stage)).filter((i) => i >= 0);
  const n = known.length ? Math.max(...known) + 1 : steps.length;
  return Math.min(n, AGENT_STAGES.length);
}

/** The five-segment track on its own, e.g. the voice assistant's listening indicator (all lit, pulsing). */
export function TraceTrack({ filled, live }: { filled: number; live: boolean }) {
  // While live the current stage counts as reached, so at least one segment is lit.
  const lit = live ? Math.max(filled, 1) : filled;
  return (
    <span className="inline-flex gap-[3px]" aria-hidden="true" data-testid="trace-track">
      {AGENT_STAGES.map((stage, i) => (
        <span
          key={stage}
          data-on={i < lit ? 'true' : 'false'}
          className={cn(
            'h-seg w-seg rounded-seg transition-colors duration-200 motion-reduce:transition-none',
            i < lit ? 'bg-agent' : 'bg-primary-line',
            live && 'animate-seg-pulse motion-reduce:animate-none motion-reduce:opacity-70',
          )}
          style={live ? { animationDelay: `${i * 150}ms` } : undefined}
        />
      ))}
    </span>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-open:rotate-180 motion-reduce:transition-none">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

/** Steps variant (mockup stepsHTML): "✓ Completed N steps" pill; open, each step with its stage, text and source. */
function StepList({ steps, source, summary, className }: Pick<AgentTraceProps, 'steps' | 'source' | 'summary' | 'className'>) {
  return (
    <details className={cn('group mb-3', className)}>
      <summary className="inline-flex cursor-pointer select-none list-none items-center gap-[7px] rounded-full bg-success-soft py-1 pe-2.5 ps-[5px] text-label font-strong text-success [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="grid h-4.5 w-4.5 place-items-center rounded-full bg-success text-[10px] font-extrabold text-white">
          ✓
        </span>
        <span>{summary ?? `Completed ${steps.length} ${steps.length === 1 ? 'step' : 'steps'}`}</span>
        <Chevron />
      </summary>
      <ol className="mt-2.5 list-none rounded-inner border border-line bg-sunk px-3.5 py-2.5 text-small text-ink-2">
        {steps.map((step, i) => (
          <li
            key={`${step.stage}-${i}`}
            data-status={step.error ? 'error' : 'ok'}
            className={cn(
              'relative grid grid-cols-[110px_1fr] gap-x-2 py-1.5 ps-7 bar:grid-cols-1',
              'before:absolute before:start-0 before:top-1.5 before:grid before:h-5 before:w-5 before:place-items-center before:rounded-full before:text-[11px] before:font-extrabold',
              step.error ? "before:bg-danger-soft before:text-danger before:content-['!']" : "before:bg-success-soft before:text-success before:content-['✓']",
              i < steps.length - 1 && "after:absolute after:-bottom-1.5 after:start-[9.5px] after:top-7 after:w-[1.5px] after:bg-line after:content-['']",
            )}
          >
            <b className={cn('font-strong', step.error ? 'text-danger' : 'text-ink')}>{stageLabel(step.stage)}</b>
            <span className={cn('min-w-0', step.error && 'text-danger')}>
              {step.text}
              {step.source && <span className="mt-0.5 block font-mono text-[11px] font-medium leading-[1.4] text-muted">Source: {step.source}</span>}
            </span>
          </li>
        ))}
      </ol>
      {source && <p className="mt-2 font-mono text-[11px] font-medium leading-[1.4] text-muted">Source: {source}</p>}
    </details>
  );
}

/**
 * The signature agent trace: five segments for Understand, Check, Decide, Execute, Follow through.
 * Live: pulses and names the current stage. Done: expands to show each step and the source.
 */
export function AgentTrace({ steps, source, live, summary, variant = 'track', className }: AgentTraceProps) {
  const filled = reached(steps);

  if (live) {
    const current = steps.length ? stageLabel(steps[steps.length - 1]!.stage) : AGENT_STAGES[0];
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn('mb-2.5 flex items-center gap-2.5 font-mono text-[11.5px] font-medium leading-[1.2] text-agent-ink', className)}
      >
        <TraceTrack filled={filled} live />
        <span>{current}…</span>
      </div>
    );
  }

  if (variant === 'steps') return <StepList steps={steps} source={source} summary={summary} className={className} />;

  return (
    <details className={cn('group mb-2.5', className)}>
      <summary className="flex cursor-pointer list-none items-center gap-2.5 font-mono text-[11px] font-medium uppercase leading-[1.2] tracking-[0.06em] text-agent-ink [&::-webkit-details-marker]:hidden">
        <TraceTrack filled={filled} live={false} />
        <span>{summary ?? 'How this was handled'}</span>
        <span aria-hidden="true" className="ms-0.5 text-small group-open:hidden">
          +
        </span>
        <span aria-hidden="true" className="ms-0.5 hidden text-small group-open:inline">
          –
        </span>
      </summary>
      <ol className="mt-2.5 list-none rounded-inner border-[1.5px] border-dashed border-trace-box-border bg-trace-box px-3.5 py-3 text-small text-ink">
        {steps.map((step, i) => (
          <li
            key={`${step.stage}-${i}`}
            className="relative py-[5px] ps-[30px] before:absolute before:start-0 before:top-1 before:grid before:h-5 before:w-5 before:place-items-center before:rounded-full before:bg-success-soft before:text-[11px] before:font-extrabold before:text-success before:content-['✓']"
          >
            <b className="font-strong text-ink">{stageLabel(step.stage)}:</b> {step.text}
          </li>
        ))}
      </ol>
      {source && <p className="mt-2 font-mono text-[11px] font-medium leading-[1.4] text-muted">Source: {source}</p>}
    </details>
  );
}
