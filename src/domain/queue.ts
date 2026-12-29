import type { Status, Ticket } from './ticket';

export const FILTERS = ['Open', 'New', 'In progress', 'Resolved', 'All'] as const;
export type Filter = (typeof FILTERS)[number];

function matchesFilter(status: Status, filter: Filter): boolean {
  if (filter === 'All') return true;
  if (filter === 'Open') return status !== 'Resolved';
  return status === filter;
}

export function filterTickets(
  tickets: readonly Ticket[],
  filter: Filter,
  search: string,
): Ticket[] {
  const term = search.trim().toLowerCase();
  return tickets
    .filter((ticket) => matchesFilter(ticket.status, filter))
    .filter((ticket) =>
      `${ticket.id} ${ticket.subject} ${ticket.requester}`.toLowerCase().includes(term),
    )
    .sort((a, b) => b.id - a.id);
}
