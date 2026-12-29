export const STATUSES = ['New', 'In progress', 'Waiting', 'Resolved'] as const;
export const PRIORITIES = ['High', 'Medium', 'Low'] as const;
export const CATEGORIES = ['Access', 'Hardware', 'Software', 'Network'] as const;
export const UNASSIGNED = 'Unassigned';
export const CURRENT_USER = 'You';

export type Status = (typeof STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Category = (typeof CATEGORIES)[number];

export interface Entry {
  kind: 'requester' | 'agent' | 'event';
  text: string;
  at: number;
}

export interface Ticket {
  id: number;
  subject: string;
  requester: string;
  category: Category;
  priority: Priority;
  status: Status;
  assignee: string;
  createdAt: number;
  resolvedAt: number | null;
  unread: boolean;
  history: Entry[];
}

export interface TicketDraft {
  subject: string;
  description: string;
  category: Category;
  priority: Priority;
}

export function openTicket(tickets: readonly Ticket[], draft: TicketDraft, now: number): Ticket {
  return {
    id: Math.max(1000, ...tickets.map((ticket) => ticket.id)) + 1,
    subject: draft.subject,
    requester: CURRENT_USER,
    category: draft.category,
    priority: draft.priority,
    status: 'New',
    assignee: UNASSIGNED,
    createdAt: now,
    resolvedAt: null,
    unread: false,
    history: [{ kind: 'requester', text: draft.description, at: now }],
  };
}

function record(ticket: Ticket, kind: Entry['kind'], text: string, at: number): Ticket {
  return { ...ticket, history: [...ticket.history, { kind, text, at }] };
}

export function changeStatus(ticket: Ticket, status: Status, now: number): Ticket {
  if (ticket.status === status) return ticket;
  const resolvedAt = status === 'Resolved' ? now : null;
  return record({ ...ticket, status, resolvedAt }, 'event', `Status: ${status}`, now);
}

export function assign(ticket: Ticket, assignee: string, now: number): Ticket {
  if (ticket.assignee === assignee) return ticket;
  return record({ ...ticket, assignee }, 'event', `Assignee: ${assignee}`, now);
}

export function changePriority(ticket: Ticket, priority: Priority, now: number): Ticket {
  if (ticket.priority === priority) return ticket;
  return record({ ...ticket, priority }, 'event', `Priority: ${priority}`, now);
}

export function replyAsAgent(ticket: Ticket, text: string, now: number): Ticket {
  const owned = ticket.assignee === UNASSIGNED ? { ...ticket, assignee: CURRENT_USER } : ticket;
  const started = owned.status === 'New' ? changeStatus(owned, 'In progress', now) : owned;
  return record(started, 'agent', text, now);
}

export function replyAsRequester(ticket: Ticket, text: string, now: number): Ticket {
  return record({ ...ticket, unread: true }, 'requester', text, now);
}

export const markAsRead = (ticket: Ticket): Ticket => ({ ...ticket, unread: false });
