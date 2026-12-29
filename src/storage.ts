import type { Ticket } from './domain/ticket';

const KEY = 'help-desk';

export function parseTickets(raw: string | null): Ticket[] | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    const valid =
      Array.isArray(value) &&
      value.length > 0 &&
      value.every((ticket) => typeof ticket?.id === 'number' && Array.isArray(ticket.history));
    return valid ? (value as Ticket[]) : null;
  } catch {
    return null;
  }
}

export function loadTickets(): Ticket[] | null {
  try {
    return parseTickets(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function saveTickets(tickets: readonly Ticket[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(tickets));
  } catch (error) {
    console.warn('The tickets could not be saved in this browser.', error);
  }
}
