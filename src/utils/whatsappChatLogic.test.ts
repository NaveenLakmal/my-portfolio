import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_WELCOME_MESSAGE,
  appendVisitorMessage,
  createInitialMessages,
  formatChatTimestamp,
  shouldShowMessageTail,
} from './whatsappChatLogic';

test('formatChatTimestamp formats morning, noon, evening, and midnight accurately', () => {
  assert.equal(formatChatTimestamp(new Date(2026, 0, 1, 0, 5)), '12:05 AM');
  assert.equal(formatChatTimestamp(new Date(2026, 0, 1, 9, 30)), '9:30 AM');
  assert.equal(formatChatTimestamp(new Date(2026, 0, 1, 12, 0)), '12:00 PM');
  assert.equal(formatChatTimestamp(new Date(2026, 0, 1, 20, 36)), '8:36 PM');
});

test('createInitialMessages starts with the exact incoming welcome message from Naveen', () => {
  const initial = createInitialMessages(new Date(2026, 0, 1, 16, 39));
  assert.equal(initial.length, 1);
  assert.equal(initial[0].sender, 'naveen');
  assert.equal(initial[0].text, INITIAL_WELCOME_MESSAGE);
  assert.equal(initial[0].text, 'Hi, How can I help you');
  assert.equal(initial[0].timestamp, '4:39 PM');
});

test('appendVisitorMessage rejects empty or whitespace-only input without mutating state', () => {
  const initial = createInitialMessages(new Date(2026, 0, 1, 16, 39));
  const emptyResult = appendVisitorMessage(initial, '');
  assert.equal(emptyResult.sent, false);
  assert.equal(emptyResult.messages, initial);

  const spacesResult = appendVisitorMessage(initial, '   \n\t  ');
  assert.equal(spacesResult.sent, false);
  assert.equal(spacesResult.messages, initial);
});

test('appendVisitorMessage trims text and appends outgoing visitor bubble with read status', () => {
  const initial = createInitialMessages(new Date(2026, 0, 1, 16, 39));
  const sentTime = new Date(2026, 0, 1, 16, 40);
  const result = appendVisitorMessage(
    initial,
    '  Hello Naveen, let us collaborate!  ',
    sentTime,
  );

  assert.equal(result.sent, true);
  assert.equal(result.messages.length, 2);
  assert.equal(result.messages[1].sender, 'visitor');
  assert.equal(result.messages[1].text, 'Hello Naveen, let us collaborate!');
  assert.equal(result.messages[1].timestamp, '4:40 PM');
  assert.equal(result.messages[1].status, 'read');
});

test('shouldShowMessageTail displays tail only on first message of each consecutive sender group', () => {
  const t1 = new Date(2026, 0, 1, 16, 39);
  const step0 = createInitialMessages(t1);
  const step1 = appendVisitorMessage(step0, 'First user message', t1).messages;
  const step2 = appendVisitorMessage(step1, 'Second user message', t1).messages;

  assert.equal(shouldShowMessageTail(step2, 0), true);
  assert.equal(shouldShowMessageTail(step2, 1), true);
  assert.equal(shouldShowMessageTail(step2, 2), false);
});
