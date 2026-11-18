import { canSee, canUseAdminPanel, homeScreen } from './auth';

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
