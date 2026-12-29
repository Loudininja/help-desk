import type { Priority, Ticket } from './ticket';

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

export const TARGET_HOURS: Record<Priority, number> = { High: 4, Medium: 24, Low: 72 };

export interface Deadline {
  remaining: number;
  usedPercent: number;
  late: boolean;
  resolved: boolean;
}

export function getDeadline(ticket: Ticket, now: number): Deadline {
  const total = TARGET_HOURS[ticket.priority] * HOUR;
  const used = (ticket.resolvedAt ?? now) - ticket.createdAt;
  return {
    remaining: total - used,
    usedPercent: Math.max(0, Math.min(100, (used / total) * 100)),
    late: used > total,
    resolved: ticket.resolvedAt !== null,
  };
}

export function formatDuration(milliseconds: number): string {
  const minutes = Math.max(1, Math.round(milliseconds / MINUTE));
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) {
    const rest = minutes < 600 ? minutes % 60 : 0;
    return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`;
  }
  const days = Math.floor(minutes / 1440);
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

export function describeDeadline({ remaining, late, resolved }: Deadline): string {
  if (resolved) return late ? 'Resolved late' : 'Resolved on time';
  return late ? `Late by ${formatDuration(-remaining)}` : `${formatDuration(remaining)} left`;
}
