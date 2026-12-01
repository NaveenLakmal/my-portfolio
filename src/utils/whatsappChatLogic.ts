export type ChatSender = 'naveen' | 'visitor';

export interface ChatMessage {
  id: string;
  sender: ChatSender;
  text: string;
  timestamp: string;
  status?: 'read';
}

export const INITIAL_WELCOME_MESSAGE = 'Hi, How can I help you';

export function formatChatTimestamp(date: Date = new Date()): string {
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const paddedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `${hours12}:${paddedMinutes} ${period}`;
}

export function createInitialMessages(now: Date = new Date()): ChatMessage[] {
  return [
    {
      id: 'welcome-naveen',
      sender: 'naveen',
      text: INITIAL_WELCOME_MESSAGE,
      timestamp: formatChatTimestamp(now),
    },
  ];
}

export function appendVisitorMessage(
  messages: ChatMessage[],
  rawText: string,
  now: Date = new Date(),
): { messages: ChatMessage[]; sent: boolean } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { messages, sent: false };
  }

  const nextMessage: ChatMessage = {
    id: `visitor-${messages.length + 1}-${now.getTime()}`,
    sender: 'visitor',
    text: trimmed,
    timestamp: formatChatTimestamp(now),
    status: 'read',
  };

  return {
    messages: [...messages, nextMessage],
    sent: true,
  };
}

export function shouldShowMessageTail(
  messages: ChatMessage[],
  index: number,
): boolean {
  if (index <= 0) {
    return true;
  }
  return messages[index - 1]?.sender !== messages[index]?.sender;
}
