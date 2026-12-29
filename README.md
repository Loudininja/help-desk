# Help desk

[![CI](https://github.com/Loudininja/help-desk/actions/workflows/ci.yml/badge.svg)](https://github.com/Loudininja/help-desk/actions/workflows/ci.yml)

A support ticket screen with a queue, conversation, service deadlines and history. Written in TypeScript, with no UI framework.

**[Try it](https://loudininja.github.io/help-desk/)**

![Ticket queue, conversation and deadline of the selected ticket](docs/preview.webp)

## Features

- Queue with status filters and search by subject, person or number
- Conversation with a simulated reply from the requester
- Status, assignee and priority changes are recorded in the ticket history
- Deadline by priority: 4 hours for high, 24 for medium and 72 for low
- Works on a phone and with the keyboard. Tickets are saved in the browser

## How it is organized

```
src/
  domain/
    ticket.ts    opening, replying and changing a ticket
    deadline.ts  time used, time left and late tickets
    queue.ts     filters and search
  ui/            rendering and the simulated requester
  storage.ts     reads and validates the saved tickets
  main.ts        connects the rules to the screen
tests/           tickets, deadlines, queue and storage
```

Business rules that are covered by tests:

- The first reply assigns the ticket to the agent and starts the work
- The clock stops when a ticket is resolved and runs again if it is reopened
- Changing the priority changes the deadline
- Choosing the value a ticket already has does not add a history entry

The rules receive the current time as an argument, so deadline tests do not depend on the clock.

## Run it

Requires Node.js 22 or later.

```
npm install
npm run dev
npm test
```

There is no server. All people and tickets are fictional.
