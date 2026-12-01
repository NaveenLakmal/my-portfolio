import type { PortfolioChatMessage } from '../services/portfolioChatApi';

/**
 * Merges incoming server messages into the current message list without
 * duplicating optimistic or socket-delivered messages.
 */
export function mergeChatMessages(
  current: PortfolioChatMessage[],
  incoming: PortfolioChatMessage,
): PortfolioChatMessage[] {
  const normalized: PortfolioChatMessage = {
    ...incoming,
    deliveryStatus: incoming.deliveryStatus ?? 'sent',
  };

  const existingById = current.findIndex((item) => item.id === normalized.id);
  if (existingById >= 0) {
    const next = [...current];
    next[existingById] = normalized;
    return next;
  }

  if (normalized.clientMessageId) {
    const existingByClientId = current.findIndex(
      (item) =>
        item.clientMessageId &&
        item.clientMessageId === normalized.clientMessageId,
    );
    if (existingByClientId >= 0) {
      const next = [...current];
      next[existingByClientId] = normalized;
      return next;
    }
  }

  const next = [...current, normalized];
  next.sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  return next;
}
