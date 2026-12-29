import { describe, expect, it } from 'vitest';
import { createSeed } from '../src/domain/seed';
import {
  CURRENT_USER,
  UNASSIGNED,
  assign,
  changePriority,
  changeStatus,
  markAsRead,
  openTicket,
  replyAsAgent,
  replyAsRequester,
} from '../src/domain/ticket';
import { parseTickets } from '../src/storage';

const NOW = 1_800_000_000_000;
const draft = {
  subject: 'Blank screen',
  description: 'It blinks.',
  category: 'Hardware',
  priority: 'Low',
} as const;
const fresh = () => openTicket([], draft, NOW);

describe('openTicket', () => {
  it('starts as new and unassigned, with the description as first message', () => {
    expect(fresh()).toMatchObject({
      id: 1001,
      status: 'New',
      assignee: UNASSIGNED,
      history: [{ kind: 'requester', text: 'It blinks.', at: NOW }],
    });
  });

  it('uses the next number in the queue', () => {
    expect(openTicket(createSeed(NOW), draft, NOW).id).toBe(1049);
  });
});

describe('changes', () => {
  it('records status, assignee and priority in the history', () => {
    const ticket = changePriority(
      assign(changeStatus(fresh(), 'Waiting', NOW), 'Diego Faria', NOW),
      'High',
      NOW,
    );
    expect(ticket.history.slice(1).map((entry) => entry.text)).toEqual([
      'Status: Waiting',
      'Assignee: Diego Faria',
      'Priority: High',
    ]);
  });

  it('does not record a change to the same value', () => {
    const ticket = fresh();
    expect(changeStatus(ticket, 'New', NOW)).toBe(ticket);
    expect(assign(ticket, UNASSIGNED, NOW)).toBe(ticket);
    expect(changePriority(ticket, 'Low', NOW)).toBe(ticket);
  });

  it('sets the resolution time and clears it when the ticket is reopened', () => {
    const resolved = changeStatus(fresh(), 'Resolved', NOW + 5);
    expect(resolved.resolvedAt).toBe(NOW + 5);
    expect(changeStatus(resolved, 'In progress', NOW + 9).resolvedAt).toBeNull();
  });
});

describe('replies', () => {
  it('takes ownership and starts the work on the first agent reply', () => {
    const ticket = replyAsAgent(fresh(), 'Looking into it.', NOW);
    expect(ticket).toMatchObject({ assignee: CURRENT_USER, status: 'In progress' });
    expect(ticket.history.at(-1)).toMatchObject({ kind: 'agent', text: 'Looking into it.' });
  });

  it('keeps the current owner and status on later replies', () => {
    const ticket = changeStatus(assign(fresh(), 'Elisa Moura', NOW), 'Waiting', NOW);
    expect(replyAsAgent(ticket, 'Any news?', NOW)).toMatchObject({
      assignee: 'Elisa Moura',
      status: 'Waiting',
    });
  });

  it('marks the ticket as unread when the requester answers', () => {
    const ticket = replyAsRequester(fresh(), 'Thanks!', NOW);
    expect(ticket.unread).toBe(true);
    expect(markAsRead(ticket).unread).toBe(false);
  });
});

describe('parseTickets', () => {
  it('restores saved tickets', () => {
    expect(parseTickets(JSON.stringify(createSeed(NOW)))).toEqual(createSeed(NOW));
  });

  it.each([null, '', 'not json', '[]', '{}', '[null]', '[{"id":1}]'])(
    'rejects invalid data: %s',
    (raw) => expect(parseTickets(raw)).toBeNull(),
  );
});
