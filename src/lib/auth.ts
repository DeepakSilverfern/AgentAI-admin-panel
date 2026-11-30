import type { paths } from './api/schema';

/** The signed-in identity, as returned by GET /v1/me. */
export type Me = paths['/v1/me']['get']['responses']['200']['content']['application/json'];
export type Role = Me['roles'][number];

export const ACCESS_COOKIE = 'rs_admin_access';
export const REFRESH_COOKIE = 'rs_admin_refresh';
/** Matches the backend refresh session lifetime (30 days). */
export const REFRESH_MAX_AGE = 30 * 24 * 60 * 60;

/** Roles that may sign in to the admin panel (CLAUDE.md: property admins, community managers, maintenance supervisors). */
export const ADMIN_PANEL_ROLES: readonly Role[] = ['super_admin', 'property_admin', 'community_manager', 'maintenance_supervisor'];

export function canUseAdminPanel(roles: readonly Role[]): boolean {
  return roles.some((r) => ADMIN_PANEL_ROLES.includes(r));
}

export type Screen = 'dashboard' | 'agents' | 'approvals' | 'maintenance' | 'policies' | 'properties' | 'residents' | 'audit' | 'knowledge' | 'connections' | 'workflows' | 'deployments';

const managers: readonly Role[] = ['super_admin', 'property_admin', 'community_manager'];

/**
 * Which screens a role sees. Mirrors resident-backend permissionService (admin:access, approval:read,
 * maintenance:review); the backend still enforces every call. Keep in step with that file.
 */
const screenRoles: Record<Screen, readonly Role[]> = {
  dashboard: managers,
  agents: managers,
  approvals: managers,
  maintenance: [...managers, 'maintenance_supervisor'],
  policies: managers,
  knowledge: managers,
  connections: managers,
  workflows: managers,
  deployments: managers,
  properties: managers,
  residents: managers,
  audit: managers,
};

export function canSee(roles: readonly Role[], screen: Screen): boolean {
  return roles.some((r) => screenRoles[screen].includes(r));
}

/** Pause or resume agents (backend agent:configure: super admins and property admins). */
export function canConfigureAgents(roles: readonly Role[]): boolean {
  return roles.some((r) => r === 'super_admin' || r === 'property_admin');
}

/** First screen a role can open, used as the landing page. */
export function homeScreen(roles: readonly Role[]): Screen | null {
  const order: Screen[] = ['dashboard', 'maintenance', 'approvals', 'policies'];
  return order.find((s) => canSee(roles, s)) ?? null;
}

/** Request header the middleware sets with the current path (server layouts use it for ?next=). */
export const PATHNAME_HEADER = 'x-rs-pathname';

export interface PropertyChoice {
  id: string;
  name: string;
}

/**
 * Properties the property switcher offers: those where the user holds an admin-panel role, plus the
 * current one. Falls back to the current property if the backend sends no list.
 */
export function adminProperties(me: Me): PropertyChoice[] {
  const current: PropertyChoice = { id: me.propertyId, name: me.propertyName ?? 'Current property' };
  const list = (me.properties ?? []).filter((p) => p.id === me.propertyId || canUseAdminPanel(p.roles));
  if (!list.some((p) => p.id === me.propertyId)) list.unshift({ ...current, roles: me.roles });
  return list.map(({ id, name }) => ({ id, name }));
}

/**
 * Where to land after switching property: the same section's list (detail pages belong to the old
 * property), or home ("/") when the user's roles at the new property can't see that section.
 */
export function pathAfterSwitch(me: Me, pathname: string, propertyId: string): string {
  const section = pathname.split('/')[1] ?? '';
  if (!section) return '/';
  if (!(section in screenRoles)) return '/';
  const screen = section as Screen;
  const roles = me.properties?.find((p) => p.id === propertyId)?.roles ?? [];
  return canSee(roles, screen) ? `/${section}` : '/';
}
