import { documentKindLabel, fileSizeLabel, occupancyKindLabel, periodLabel, residentRoleLabel } from './labels';

describe('labels', () => {
  it('names occupancy kinds and resident roles', () => {
    expect(occupancyKindLabel('resident')).toBe('Household member');
    expect(residentRoleLabel('resident_tenant')).toBe('Tenant');
    expect(residentRoleLabel('something_new')).toBe('something_new');
  });
  it('formats lease periods in Dubai time', () => {
    // 30 Nov 23:59:59 UTC is already 1 Dec in Dubai.
    expect(periodLabel('2026-12-01T00:00:00.000Z', '2027-11-30T19:59:59.000Z')).toBe('1 Dec 2026 to 30 Nov 2027');
    expect(periodLabel(null, null)).toBeNull();
    expect(periodLabel('2026-12-01T00:00:00.000Z', null)).toBe('From 1 Dec 2026');
  });
  it('formats sizes and document kinds', () => {
    expect(fileSizeLabel(2048)).toBe('2 KB');
    expect(fileSizeLabel(3_500_000)).toBe('3.3 MB');
    expect(documentKindLabel('tenancy-contract')).toBe('Tenancy contract');
  });
});
