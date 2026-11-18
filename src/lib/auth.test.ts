import { canSee, canUseAdminPanel, homeScreen, pathAfterSwitch } from './auth';

describe('auth role gating', () => {
  it('admits admin roles and refuses residents and front-line staff', () => {
    expect(canUseAdminPanel(['property_admin'])).toBe(true);
    expect(canUseAdminPanel(['maintenance_supervisor'])).toBe(true);
    expect(canUseAdminPanel(['resident_tenant'])).toBe(false);
    expect(canUseAdminPanel(['resident_owner', 'authorised_occupant'])).toBe(false);
    expect(canUseAdminPanel(['concierge'])).toBe(false);
    expect(canUseAdminPanel([])).toBe(false);
  });

  it('shows maintenance supervisors only Maintenance', () => {
    expect(canSee(['maintenance_supervisor'], 'maintenance')).toBe(true);
    expect(canSee(['maintenance_supervisor'], 'dashboard')).toBe(false);
    expect(canSee(['maintenance_supervisor'], 'approvals')).toBe(false);
    expect(homeScreen(['maintenance_supervisor'])).toBe('maintenance');
  });

  it('lands managers on the dashboard', () => {
    expect(homeScreen(['property_admin'])).toBe('dashboard');
    expect(homeScreen(['community_manager'])).toBe('dashboard');
    expect(homeScreen(['resident_tenant'])).toBeNull();
  });
});

describe('adminProperties', () => {
  const base = { id: 'u', email: 'a@b.test', name: 'Admin', roles: ['property_admin' as const], propertyId: 'p1', unitId: null };

  it('offers properties where the user has an admin-panel role, plus the current one', async () => {
    const { adminProperties } = await import('./auth');
    expect(
      adminProperties({
        ...base,
        propertyName: 'Marina Crest Residences',
        properties: [
          { id: 'p1', name: 'Marina Crest Residences', roles: ['property_admin'] },
          { id: 'p2', name: 'Palm View Towers', roles: ['resident_owner'] },
          { id: 'p3', name: 'Sea Breeze', roles: ['community_manager'] },
        ],
      }),
    ).toEqual([
      { id: 'p1', name: 'Marina Crest Residences' },
      { id: 'p3', name: 'Sea Breeze' },
    ]);
  });

  it('falls back to the current property when no list is sent', async () => {
    const { adminProperties } = await import('./auth');
    expect(adminProperties(base)).toEqual([{ id: 'p1', name: 'Current property' }]);
    expect(adminProperties({ ...base, propertyName: 'Marina Crest Residences' })).toEqual([{ id: 'p1', name: 'Marina Crest Residences' }]);
  });
});

describe('pathAfterSwitch', () => {
  const me = {
    id: 'u', email: 'a@b.test', name: 'Admin', roles: ['property_admin' as const], propertyId: 'p1', unitId: null,
    properties: [
      { id: 'p1', name: 'Marina Crest Residences', roles: ['property_admin' as const] },
      { id: 'p2', name: 'Palm Gardens', roles: ['property_admin' as const] },
      { id: 'p3', name: 'Creek View', roles: ['maintenance_supervisor' as const] },
    ],
  };
  it('keeps list screens and leaves detail pages for the list', () => {
    expect(pathAfterSwitch(me, '/residents', 'p2')).toBe('/residents');
    expect(pathAfterSwitch(me, '/residents/abc', 'p2')).toBe('/residents');
    expect(pathAfterSwitch(me, '/properties/units/abc', 'p2')).toBe('/properties');
    expect(pathAfterSwitch(me, '/', 'p2')).toBe('/');
  });
  it('goes home when the new role cannot see the screen', () => {
    expect(pathAfterSwitch(me, '/residents', 'p3')).toBe('/');
    expect(pathAfterSwitch(me, '/maintenance', 'p3')).toBe('/maintenance');
    expect(pathAfterSwitch(me, '/dev/components', 'p2')).toBe('/');
  });
});
