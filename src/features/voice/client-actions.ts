import { draftPath } from '@/lib/routes';
import type { ScreenContext, VoiceAction } from './hooks/use-voice';

/** Admin screens the backend can navigate to. Other apps' screens (home, tasks, ...) are ignored here. */
const SCREENS: Partial<Record<string, string>> = {
  dashboard: '/',
  agents: '/agents',
  approvals: '/approvals',
  maintenance: '/maintenance',
  policies: '/policies',
  audit: '/audit',
};

type FocusTarget = Extract<VoiceAction, { type: 'focus' }>['target'];

/** Where each focus target lives; the id becomes the hash so the screen highlights it (useHashFocus). */
function focusHref(target: FocusTarget, id: string | null): string | null {
  const at = (path: string) => (id ? `${path}#${encodeURIComponent(id)}` : path);
  switch (target) {
    case 'approval':
      return at('/approvals');
    case 'agent':
      return at('/agents');
    case 'policy':
      return at('/policies');
    case 'policy_draft':
      return id ? draftPath(id) : '/policies/upload';
    case 'policy_upload':
      return '/policies/upload';
    case 'risk_review':
      return '/maintenance';
    case 'work_order':
      return at('/maintenance');
    case 'access_exception':
    case 'handoff':
      return '/agents';
    default:
      return null;
  }
}

/**
 * One destination for a command's actions: the first focus the admin panel can show (it is more specific),
 * else the last navigate. Null when nothing applies here.
 */
export function destination(actions: readonly VoiceAction[]): string | null {
  for (const a of actions) {
    if (a.type === 'focus') {
      const href = focusHref(a.target, a.id);
      if (href) return href;
    }
  }
  let href: string | null = null;
  for (const a of actions) {
    if (a.type === 'navigate' && SCREENS[a.screen]) href = SCREENS[a.screen]!;
    if (a.type === 'open_task') href = `/maintenance#${encodeURIComponent(a.workOrderId)}`;
  }
  return href;
}

/** Screen context sent with each command: the section the user is on, and the policy draft open on screen. */
export function screenContext(pathname: string, search: URLSearchParams | null): ScreenContext {
  const section = pathname.split('/')[1] || 'dashboard';
  const ctx: ScreenContext = { screen: section.slice(0, 60) };
  const draftId = section === 'policies' ? search?.get('draft') : null;
  if (draftId && /^[0-9a-f-]{36}$/i.test(draftId)) ctx.draftId = draftId;
  return ctx;
}
