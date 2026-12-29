import { describe, expect, it } from 'vitest';
import {
  HOUR,
  MINUTE,
  describeDeadline,
  formatDuration,
  getDeadline,
} from '../src/domain/deadline';
import { filterTickets } from '../src/domain/queue';
import { createSeed } from '../src/domain/seed';
import { changePriority, changeStatus, openTicket } from '../src/domain/ticket';

const NOW = 1_800_000_000_000;
const ticket = openTicket(
  [],
  { subject: 'VPN', description: 'Offline', category: 'Network', priority: 'High' },
  NOW,
);

describe('getDeadline', () => {
  it('counts down the target time of the priority', () => {
    expect(getDeadline(ticket, NOW + HOUR)).toMatchObject({
      remaining: 3 * HOUR,
      usedPercent: 25,
      late: false,
    });
  });

  it('is late only after the target time', () => {
    expect(getDeadline(ticket, NOW + 4 * HOUR).late).toBe(false);
    expect(getDeadline(ticket, NOW + 4 * HOUR + 1)).toMatchObject({ late: true, usedPercent: 100 });
  });

  it('stops counting when the ticket is resolved', () => {
    const resolved = changeStatus(ticket, 'Resolved', NOW + HOUR);
    expect(describeDeadline(getDeadline(resolved, NOW + 100 * HOUR))).toBe('Resolved on time');
  });

  it('follows a priority change', () => {
    const relaxed = changePriority(ticket, 'Low', NOW);
    expect(getDeadline(relaxed, NOW + 5 * HOUR).late).toBe(false);
  });

  it('describes open tickets', () => {
    expect(describeDeadline(getDeadline(ticket, NOW + HOUR))).toBe('3 h left');
    expect(describeDeadline(getDeadline(ticket, NOW + 5 * HOUR))).toBe('Late by 1 h');
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '1 min'],
    [59 * MINUTE, '59 min'],
    [90 * MINUTE, '1 h 30 min'],
    [11.5 * HOUR, '11 h'],
    [24 * HOUR, '1 day'],
    [50 * HOUR, '2 days'],
  ])('formats %d ms as %s', (value, text) => expect(formatDuration(value)).toBe(text));
});

describe('filterTickets', () => {
  const ids = (...args: [Parameters<typeof filterTickets>[1], string]) =>
    filterTickets(createSeed(NOW), ...args).map((item) => item.id);

  it('hides resolved tickets from the open queue, newest first', () => {
    expect(ids('Open', '')).toEqual([1048, 1047, 1045, 1042]);
  });

  it('filters by status', () => {
    expect(ids('Resolved', '')).toEqual([1039]);
    expect(ids('All', '')).toHaveLength(5);
  });

  it('searches by subject, person and number', () => {
    expect(ids('All', 'wi-fi')).toEqual([1042]);
    expect(ids('All', ' CARLA ')).toEqual([1039]);
    expect(ids('All', '1047')).toEqual([1047]);
    expect(ids('All', 'nothing')).toEqual([]);
  });
});
