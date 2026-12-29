import './styles.css';
import { filterTickets, type Filter } from './domain/queue';
import { createSeed } from './domain/seed';
import {
  CATEGORIES,
  CURRENT_USER,
  PRIORITIES,
  assign,
  changePriority,
  changeStatus,
  markAsRead,
  openTicket,
  replyAsAgent,
  replyAsRequester,
  type Category,
  type Priority,
  type Status,
  type Ticket,
} from './domain/ticket';
import { loadTickets, saveTickets } from './storage';
import { $, $$ } from './ui/dom';
import { optionList, renderDeadline, renderFilters, renderQueue, renderTicket } from './ui/render';
import { simulateRequester } from './ui/requester';

const DEADLINE_REFRESH = 30_000;
const smallScreen = matchMedia('(max-width: 760px)');
const search = $<HTMLInputElement>('#search');
const replyText = $<HTMLTextAreaElement>('#reply-text');
const dialog = $<HTMLDialogElement>('#ticket-dialog');
const form = $<HTMLFormElement>('#ticket-form');

let tickets = loadTickets() ?? createSeed(Date.now());
let filter: Filter = 'Open';
let selectedId = tickets[0].id;

const selected = () => tickets.find((ticket) => ticket.id === selectedId) ?? tickets[0];
const ticketButton = (id: number) => document.querySelector<HTMLElement>(`[data-ticket="${id}"]`);

function refreshQueue(): void {
  renderFilters(filter);
  renderQueue(filterTickets(tickets, filter, search.value), selectedId, search.value.trim() !== '');
}

function refresh(hasNewEntry = false): void {
  saveTickets(tickets);
  refreshQueue();
  renderTicket(selected(), Date.now(), requester.isTyping(selectedId), hasNewEntry);
}

function update(id: number, change: (ticket: Ticket) => Ticket): void {
  tickets = tickets.map((ticket) => (ticket.id === id ? change(ticket) : ticket));
}

function select(id: number, focusSubject: boolean): void {
  selectedId = id;
  update(id, markAsRead);
  document.body.classList.add('show-ticket');
  refresh();
  if (focusSubject) $('#subject').focus({ preventScroll: true });
}

const requester = simulateRequester({
  onTyping(id) {
    if (id === selectedId) renderTicket(selected(), Date.now(), true, false);
  },
  onReply(id, text) {
    update(id, (ticket) => replyAsRequester(ticket, text, Date.now()));
    if (id !== selectedId) return refresh();
    update(id, markAsRead);
    refresh(true);
  },
});

$('#tickets').addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-ticket]');
  if (!button) return;
  select(Number(button.dataset.ticket), smallScreen.matches);
  if (!smallScreen.matches) ticketButton(selectedId)?.focus({ preventScroll: true });
});

$('#tickets').addEventListener('keydown', (event) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const buttons = $$('[data-ticket]');
  buttons[buttons.indexOf(document.activeElement as HTMLElement) + step]?.focus();
});

$('#filters').addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLElement>('[data-filter]');
  if (!button) return;
  filter = button.dataset.filter as Filter;
  refreshQueue();
  $(`[data-filter="${filter}"]`).focus();
});

search.addEventListener('input', refreshQueue);

$('#back').addEventListener('click', () => {
  document.body.classList.remove('show-ticket');
  ticketButton(selectedId)?.focus();
});

function onDetailChange<T extends string>(
  selector: string,
  change: (ticket: Ticket, value: T, now: number) => Ticket,
): void {
  const select = $<HTMLSelectElement>(selector);
  select.addEventListener('change', () => {
    const value = select.value as T;
    update(selectedId, (ticket) => change(ticket, value, Date.now()));
    refresh();
  });
}

onDetailChange<Status>('#status', changeStatus);
onDetailChange<string>('#assignee', assign);
onDetailChange<Priority>('#priority', changePriority);

$('#reply').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = replyText.value.trim();
  if (!text) return;
  replyText.value = '';
  update(selectedId, (ticket) => replyAsAgent(ticket, text, Date.now()));
  refresh(true);
  if (selected().requester !== CURRENT_USER) requester.answer(selectedId);
});

replyText.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  $<HTMLFormElement>('#reply').requestSubmit();
});

$('[name=category]', form).innerHTML = optionList(CATEGORIES);
$('[name=priority]', form).innerHTML = optionList(PRIORITIES, 'Medium');
$('#new-ticket').addEventListener('click', () => dialog.showModal());
$('#cancel').addEventListener('click', () => dialog.close());

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const subject = String(data.get('subject')).trim();
  const description = String(data.get('description')).trim();
  if (!subject || !description) return;
  const ticket = openTicket(
    tickets,
    {
      subject,
      description,
      category: data.get('category') as Category,
      priority: data.get('priority') as Priority,
    },
    Date.now(),
  );
  tickets = [...tickets, ticket];
  filter = 'Open';
  search.value = '';
  form.reset();
  dialog.close();
  select(ticket.id, true);
});

$('#reset').addEventListener('click', () => {
  requester.stop();
  tickets = createSeed(Date.now());
  selectedId = tickets[0].id;
  filter = 'Open';
  refresh();
});

setInterval(() => renderDeadline(selected(), Date.now()), DEADLINE_REFRESH);
update(selectedId, markAsRead);
refresh();
