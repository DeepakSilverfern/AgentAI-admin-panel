import type { Metadata } from 'next';
import { Brand } from '@/components/layout/brand-mark';
import { NavIcon } from '@/components/layout/sidebar-nav';
import { AiOrb, SparkIcon } from '@/components/voice/ai-orb';
import { MicIcon } from '@/components/voice/mic-button';
import { LoginForm, ROLE_REFUSED_MESSAGE } from '@/features/auth/components/login-form';
import { safeNext } from '@/lib/session';

export const metadata: Metadata = { title: 'Sign in' };

const FEATURES = [
  { icon: <MicIcon size={16} />, title: 'Type or speak', text: 'One Ask AI button in every portal' },
  { icon: <SparkIcon size={16} />, title: 'Agents do the work', text: 'Requests flow to concierge, staff and admin' },
  { icon: <NavIcon name="approvals" size={16} />, title: 'People stay in control', text: 'Identity checks and exceptions need a person' },
];

/** Split sign-in (mockup login / .onb): form on the left, navy "behind the scenes" panel on the right (hidden below 1100px). */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] bg-surface rail:grid-cols-1">
      <div className="flex flex-col px-10 py-7 bar:px-5 bar:py-5">
        <Brand />
        <main className="m-auto flex w-full max-w-[460px] flex-col py-10">
          <span className="font-mono text-eyebrow font-medium uppercase text-primary">Admin portal</span>
          <h1 className="mb-1.5 mt-3 font-display text-hero font-extrabold bar:text-display">Sign in to Resident Services</h1>
          <p className="mb-5.5 text-muted">For property admins, community managers and maintenance supervisors.</p>
          <LoginForm next={safeNext(next)} initialError={error === 'role' ? ROLE_REFUSED_MESSAGE : null} />
        </main>
        <p className="text-caption text-muted">Resident Services AI Platform</p>
      </div>
      <aside
        aria-label="About the platform"
        className="relative m-3.5 flex flex-col gap-6.5 overflow-hidden rounded-[28px] bg-navy px-[52px] pb-[44px] pt-[56px] text-navy-ink rail:hidden"
      >
        <div>
          <span className="font-mono text-eyebrow font-medium uppercase text-navy-label">Behind the scenes</span>
          <h2 className="mb-3 mt-3 max-w-[560px] text-[34px] font-extrabold leading-[1.1] tracking-[-0.035em]">Resident Services AI Platform</h2>
          <p className="max-w-[520px] text-[15.5px] text-navy-mute">
            Everything residents do triggers agents that work across the concierge, staff and admin interfaces.
          </p>
        </div>
        <div className="grid min-h-[200px] flex-1 place-items-center">
          <span className="grid h-[250px] w-[250px] place-items-center rounded-full border border-nav-hover">
            <span className="grid h-[150px] w-[150px] place-items-center rounded-full border border-nav-hover">
              <AiOrb size="hero" />
            </span>
          </span>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {FEATURES.map((f) => (
            <li key={f.title} className="flex items-center gap-3.5 rounded-inner border border-nav-hover bg-nav-hover px-3.5 py-3">
              <span className="grid h-8 w-8 flex-none place-items-center rounded-btn-sm bg-navy-3 text-navy-ink">{f.icon}</span>
              <span>
                <b className="block text-ui">{f.title}</b>
                <small className="block text-caption text-navy-mute">{f.text}</small>
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
