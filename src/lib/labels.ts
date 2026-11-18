import { formatDay } from './format';

/** Display copy for values the backend returns as codes. */
const KINDS: Record<string, string> = { owner: 'Owner', tenant: 'Tenant', resident: 'Household member' };
const ROLES: Record<string, string> = { resident_owner: 'Owner', resident_tenant: 'Tenant', authorised_occupant: 'Authorised occupant' };

export const occupancyKindLabel = (kind: string) => KINDS[kind] ?? kind;
export const residentRoleLabel = (role: string) => ROLES[role] ?? role;

/** "1 Dec 2026 to 30 Nov 2027", "From 1 Dec 2026", "Until …", or null with no dates. */
export function periodLabel(startsAt: string | null, endsAt: string | null): string | null {
  if (startsAt && endsAt) return `${formatDay(startsAt)} to ${formatDay(endsAt)}`;
  if (startsAt) return `From ${formatDay(startsAt)}`;
  if (endsAt) return `Until ${formatDay(endsAt)}`;
  return null;
}

export function fileSizeLabel(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "tenancy-contract" -> "Tenancy contract". */
export const documentKindLabel = (kind: string) => (kind ? kind[0]!.toUpperCase() + kind.slice(1).replace(/-/g, ' ') : 'File');
