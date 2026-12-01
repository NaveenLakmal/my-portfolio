import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeChatMessages } from './chatMessages';

test('mergeChatMessages replaces optimistic message when server message arrives', () => {
  const optimistic = {
    id: 'optimistic-c1',
    conversationId: 'conv-1',
    sender: 'visitor' as const,
    message: 'Hello Naveen',
    clientMessageId: 'c1',
    createdAt: '2026-12-01T10:00:00.000Z',
    deliveryStatus: 'sending' as const,
  };

  const serverVisitor = {
    id: 'msg-1',
    conversationId: 'conv-1',
    sender: 'visitor' as const,
    message: 'Hello Naveen',
    clientMessageId: 'c1',
    createdAt: '2026-12-01T10:00:00.200Z',
  };

  const afterSocket = mergeChatMessages([optimistic], serverVisitor);
  assert.equal(afterSocket.length, 1);
  assert.equal(afterSocket[0].id, 'msg-1');
  assert.equal(afterSocket[0].deliveryStatus, 'sent');

  // Re-delivery via REST response must not duplicate.
  const afterRest = mergeChatMessages(afterSocket, serverVisitor);
  assert.equal(afterRest.length, 1);
});

test('mergeChatMessages deduplicates bot replies arriving via both Socket.IO and REST', () => {
  const botMsg = {
    id: 'bot-1',
    conversationId: 'conv-1',
    sender: 'bot' as const,
    message: 'Hi! How can I help?',
    createdAt: '2026-12-01T10:00:01.000Z',
  };

  const once = mergeChatMessages([], botMsg);
  const twice = mergeChatMessages(once, botMsg);
  assert.equal(twice.length, 1);
  assert.equal(twice[0].id, 'bot-1');
});
