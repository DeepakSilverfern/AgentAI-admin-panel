import { destination, screenContext } from './client-actions';

describe('destination', () => {
  it('prefers a focus the admin panel can show over navigate', () => {
    expect(destination([{ type: 'navigate', screen: 'agents' }, { type: 'focus', target: 'agent', id: 'visitor' }])).toBe('/agents#visitor');
    expect(destination([{ type: 'navigate', screen: 'approvals' }, { type: 'focus', target: 'approval', id: 'a1' }])).toBe('/approvals#a1');
    expect(destination([{ type: 'focus', target: 'policy_draft', id: 'd1' }])).toBe('/policies/upload?draft=d1');
  });

  it('navigates to admin screens and ignores other apps', () => {
    expect(destination([{ type: 'navigate', screen: 'audit' }])).toBe('/audit');
    expect(destination([{ type: 'navigate', screen: 'dashboard' }])).toBe('/');
    expect(destination([{ type: 'navigate', screen: 'tasks' }])).toBeNull();
    expect(destination([{ type: 'focus', target: 'evidence_before', id: null }])).toBeNull();
    expect(destination([])).toBeNull();
  });
});

describe('screenContext', () => {
  it('sends the section and an open draft', () => {
    expect(screenContext('/', null)).toEqual({ screen: 'dashboard' });
    expect(screenContext('/approvals', new URLSearchParams())).toEqual({ screen: 'approvals' });
    const id = '0b7c5f8e-3c1a-4c2b-9d7e-1f2a3b4c5d6e';
    expect(screenContext('/policies/upload', new URLSearchParams({ draft: id }))).toEqual({ screen: 'policies', draftId: id });
    expect(screenContext('/policies/upload', new URLSearchParams({ draft: 'nope' }))).toEqual({ screen: 'policies' });
  });
});
