const REPLIES = [
  'Got it, thanks for the update!',
  'I will test it here and confirm soon.',
  'Perfect. I will write here if anything changes.',
];
const TYPING_DELAY = 900;
const REPLY_DELAY = 3400;

interface RequesterOptions {
  onTyping(ticketId: number): void;
  onReply(ticketId: number, text: string): void;
}

export function simulateRequester({ onTyping, onReply }: RequesterOptions) {
  const typing = new Set<number>();
  const pending = new Map<number, number[]>();
  let next = 0;

  return {
    isTyping: (ticketId: number) => typing.has(ticketId),
    answer(ticketId: number): void {
      if (pending.has(ticketId)) return;
      pending.set(ticketId, [
        window.setTimeout(() => {
          typing.add(ticketId);
          onTyping(ticketId);
        }, TYPING_DELAY),
        window.setTimeout(() => {
          typing.delete(ticketId);
          pending.delete(ticketId);
          onReply(ticketId, REPLIES[next++ % REPLIES.length]);
        }, REPLY_DELAY),
      ]);
    },
    stop(): void {
      [...pending.values()].flat().forEach(clearTimeout);
      pending.clear();
      typing.clear();
    },
  };
}
