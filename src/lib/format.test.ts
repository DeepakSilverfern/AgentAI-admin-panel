import { formatDateTime, formatTime, timeAgo } from './format';

describe('format', () => {
  it('shows UTC times in Asia/Dubai (UTC+4)', () => {
    expect(formatTime('2026-11-18T06:30:00Z')).toBe('10:30');
    expect(formatDateTime('2026-11-18T22:15:00Z')).toBe('19 Nov, 02:15');
  });

  it('formats relative times like the mockup', () => {
    const now = new Date('2026-11-18T12:00:00Z');
    expect(timeAgo('2026-11-18T11:59:40Z', now)).toBe('just now');
    expect(timeAgo('2026-11-18T11:55:00Z', now)).toBe('5 min ago');
    expect(timeAgo('2026-11-18T09:00:00Z', now)).toBe('3 h ago');
    expect(timeAgo('2026-11-15T09:00:00Z', now)).toBe('15 Nov');
  });
});
