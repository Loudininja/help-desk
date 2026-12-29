import { HOUR, MINUTE } from './deadline';
import { CURRENT_USER, UNASSIGNED, type Ticket } from './ticket';

export const TEAM: readonly string[] = [UNASSIGNED, CURRENT_USER, 'Diego Faria', 'Elisa Moura'];

export function createSeed(now: number): Ticket[] {
  const ago = (hours: number) => now - hours * HOUR;
  return [
    {
      id: 1048,
      subject: 'Second floor printer does not feed paper',
      requester: 'Gisele Antunes',
      category: 'Hardware',
      priority: 'Medium',
      status: 'New',
      assignee: UNASSIGNED,
      createdAt: now - 38 * MINUTE,
      resolvedAt: null,
      unread: true,
      history: [
        {
          kind: 'requester',
          text: 'Good morning! The printer near the kitchen shows a red light and does not pull the paper. I already changed the paper.',
          at: now - 38 * MINUTE,
        },
      ],
    },
    {
      id: 1047,
      subject: 'Cannot sign in after vacation',
      requester: 'Bruno Leal',
      category: 'Access',
      priority: 'High',
      status: 'New',
      assignee: UNASSIGNED,
      createdAt: ago(2.75),
      resolvedAt: null,
      unread: true,
      history: [
        {
          kind: 'requester',
          text: 'I am back today and my password no longer works. I need to send a report by the end of the day.',
          at: ago(2.75),
        },
      ],
    },
    {
      id: 1045,
      subject: 'Monthly report takes too long to open',
      requester: 'Ana Prado',
      category: 'Software',
      priority: 'Medium',
      status: 'In progress',
      assignee: CURRENT_USER,
      createdAt: ago(9),
      resolvedAt: null,
      unread: false,
      history: [
        {
          kind: 'requester',
          text: 'The report takes almost two minutes to load. It used to be instant.',
          at: ago(9),
        },
        { kind: 'event', text: 'Status: In progress', at: ago(8) },
        {
          kind: 'agent',
          text: 'Hi Ana! I found a slow query. I am testing the fix and will let you know today.',
          at: ago(7),
        },
        { kind: 'requester', text: 'Great, thank you!', at: ago(6.8) },
      ],
    },
    {
      id: 1042,
      subject: 'Wi-Fi drops in the meeting room',
      requester: 'Hugo Campos',
      category: 'Network',
      priority: 'Low',
      status: 'Waiting',
      assignee: 'Diego Faria',
      createdAt: ago(30),
      resolvedAt: null,
      unread: false,
      history: [
        {
          kind: 'requester',
          text: 'The connection drops whenever the room fills up.',
          at: ago(30),
        },
        {
          kind: 'agent',
          text: 'Hugo, does it also happen with the cable plugged in?',
          at: ago(26),
        },
        { kind: 'event', text: 'Status: Waiting', at: ago(26) },
      ],
    },
    {
      id: 1039,
      subject: 'Install the design software on a new laptop',
      requester: 'Carla Nunes',
      category: 'Hardware',
      priority: 'Low',
      status: 'Resolved',
      assignee: 'Elisa Moura',
      createdAt: ago(52),
      resolvedAt: ago(47),
      unread: false,
      history: [
        { kind: 'requester', text: 'My new laptop is missing the design software.', at: ago(52) },
        {
          kind: 'agent',
          text: 'Installed, Carla. You can open it from the start menu.',
          at: ago(47),
        },
        { kind: 'event', text: 'Status: Resolved', at: ago(47) },
      ],
    },
  ];
}
