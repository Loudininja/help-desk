import { TARGET_HOURS, describeDeadline, formatDuration, getDeadline } from '../domain/deadline';
import { FILTERS, type Filter } from '../domain/queue';
import { TEAM } from '../domain/seed';
import { PRIORITIES, STATUSES, UNASSIGNED, type Entry, type Ticket } from '../domain/ticket';
import { $, escapeHtml } from './dom';

const DEADLINE_COLORS = { late: '#a3180c', close: '#b87400', safe: '#2c6148' };

export const optionList = (values: readonly string[], selected?: string) =>
  values
    .map((value) => `<option ${value === selected ? 'selected' : ''}>${value}</option>`)
    .join('');

export function renderFilters(active: Filter): void {
  $('#filters').innerHTML = FILTERS.map(
    (filter) =>
      `<button data-filter="${filter}" aria-pressed="${filter === active}">${filter}</button>`,
  ).join('');
}

export function renderQueue(
  tickets: readonly Ticket[],
  selectedId: number,
  searching: boolean,
): void {
  const rows = tickets.map(
    (ticket) => `<li>
      <button data-ticket="${ticket.id}" class="${ticket.unread ? 'is-unread' : ''}" ${ticket.id === selectedId ? 'aria-current="true"' : ''}>
        <b>${escapeHtml(ticket.subject)}</b>
        <span class="priority ${ticket.priority.toLowerCase()}">${ticket.priority}</span>
        <small>${ticket.id}, ${escapeHtml(ticket.requester)}</small>
        <small>${ticket.status}</small>
      </button>
    </li>`,
  );
  const empty = `<li class="empty">${searching ? 'No ticket matches this search.' : 'No tickets here.'}</li>`;
  $('#tickets').innerHTML = rows.join('') || empty;
}

function entryTemplate(ticket: Ticket, entry: Entry, isNew: boolean, now: number): string {
  if (entry.kind === 'event') {
    return `<p class="event">${escapeHtml(entry.text)}, ${formatDuration(now - entry.at)} ago</p>`;
  }
  const agent = ticket.assignee === UNASSIGNED ? 'Support' : ticket.assignee;
  const author = entry.kind === 'agent' ? agent : ticket.requester;
  const classes = ['message', entry.kind === 'agent' && 'is-agent', isNew && 'is-new'];
  return `<div class="${classes.filter(Boolean).join(' ')}"><b>${escapeHtml(author)}</b>${escapeHtml(entry.text)}</div>`;
}

export function renderDeadline(ticket: Ticket, now: number): void {
  const deadline = getDeadline(ticket, now);
  const level = deadline.late ? 'late' : deadline.usedPercent > 70 ? 'close' : 'safe';
  const bar = $<HTMLProgressElement>('#deadline-bar');
  bar.value = deadline.usedPercent;
  bar.style.setProperty('--deadline-color', DEADLINE_COLORS[level]);
  $('#deadline-text').textContent = describeDeadline(deadline);
  $('#deadline-rule').textContent =
    `${ticket.priority} priority: ${TARGET_HOURS[ticket.priority]}-hour target`;
}

export function renderTicket(
  ticket: Ticket,
  now: number,
  typing: boolean,
  hasNewEntry: boolean,
): void {
  $('#subject').textContent = ticket.subject;
  $('#summary').textContent =
    `Ticket ${ticket.id}, ${ticket.category}, opened by ${ticket.requester} ${formatDuration(now - ticket.createdAt)} ago`;
  const messages = $('#messages');
  messages.innerHTML = ticket.history
    .map((entry, index) =>
      entryTemplate(ticket, entry, hasNewEntry && index === ticket.history.length - 1, now),
    )
    .join('');
  messages.scrollTop = messages.scrollHeight;
  $('#typing').textContent = typing ? `${ticket.requester} is typing…` : '';
  $('#status').innerHTML = optionList(STATUSES, ticket.status);
  $('#assignee').innerHTML = optionList(TEAM, ticket.assignee);
  $('#priority').innerHTML = optionList(PRIORITIES, ticket.priority);
  renderDeadline(ticket, now);
}
