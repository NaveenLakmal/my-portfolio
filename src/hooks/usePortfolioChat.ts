import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  endPortfolioSession,
  fetchPortfolioMessages,
  getBackendBaseUrl,
  initPortfolioSession,
  PortfolioChatApiError,
  sendPortfolioMessage,
  type PortfolioChatMessage,
} from '../services/portfolioChatApi';
import { mergeChatMessages } from '../utils/chatMessages';

export const MAX_PORTFOLIO_MESSAGE_LENGTH = 2000;

function generateClientId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function usePortfolioChat(isOpen: boolean) {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<PortfolioChatMessage[]>([]);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const activeConversationIdRef = useRef<string | null>(null);
  const initPromiseRef = useRef<Promise<string> | null>(null);

  useEffect(() => {
    activeConversationIdRef.current = conversationId;
  }, [conversationId]);

  const disconnectSocket = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setIsSocketConnected(false);
  }, []);

  const connectSocket = useCallback(
    (targetConversationId: string) => {
      disconnectSocket();

      const baseUrl = getBackendBaseUrl();
      const socket = io(`${baseUrl}/portfolio-chat`, {
        withCredentials: true,
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 8,
        reconnectionDelay: 1000,
      });

      socket.on('connect', () => {
        setIsSocketConnected(true);
        const currentConvId =
          activeConversationIdRef.current ?? targetConversationId;
        socket.emit('join-conversation', { conversationId: currentConvId });
      });

      socket.io.on('reconnect', () => {
        const currentConvId =
          activeConversationIdRef.current ?? targetConversationId;
        if (currentConvId) {
          socket.emit('join-conversation', { conversationId: currentConvId });
          void fetchPortfolioMessages(currentConvId)
            .then((res) => {
              setMessages((prev) => {
                let updated = prev;
                for (const msg of res.messages) {
                  updated = mergeChatMessages(updated, msg);
                }
                return updated;
              });
            })
            .catch(() => undefined);
        }
      });

      socket.on('disconnect', () => {
        setIsSocketConnected(false);
      });

      socket.on(
        'bot-typing',
        (payload: { conversationId?: string; isTyping?: boolean }) => {
          if (payload?.conversationId !== activeConversationIdRef.current) return;
          setIsBotTyping(Boolean(payload.isTyping));
        },
      );

      socket.on(
        'new-message',
        (payload: {
          conversationId?: string;
          message?: PortfolioChatMessage;
        }) => {
          if (
            !payload?.message ||
            payload.conversationId !== activeConversationIdRef.current
          ) {
            return;
          }
          setMessages((prev) => mergeChatMessages(prev, payload.message!));
        },
      );

      socket.on(
        'message-error',
        (payload: {
          conversationId?: string;
          error?: string;
          clientMessageId?: string;
          visitorMessageId?: string;
        }) => {
          if (payload?.conversationId !== activeConversationIdRef.current) return;
          setIsBotTyping(false);
          if (payload.error) {
            setError(payload.error);
          }
          if (payload.clientMessageId || payload.visitorMessageId) {
            setMessages((prev) =>
              prev.map((m) =>
                (payload.clientMessageId &&
                  m.clientMessageId === payload.clientMessageId) ||
                (payload.visitorMessageId && m.id === payload.visitorMessageId)
                  ? { ...m, deliveryStatus: 'failed' }
                  : m,
              ),
            );
          }
        },
      );

      socketRef.current = socket;
    },
    [disconnectSocket],
  );

  const ensureInitialized = useCallback(
    async (forceNew = false): Promise<string> => {
      if (!forceNew && activeConversationIdRef.current) {
        return activeConversationIdRef.current;
      }

      if (!forceNew && initPromiseRef.current) {
        return initPromiseRef.current;
      }

      const promise = (async () => {
        setIsInitializing(true);
        setError(null);
        try {
          const session = await initPortfolioSession();
          activeConversationIdRef.current = session.conversationId;
          setConversationId(session.conversationId);

          const history = await fetchPortfolioMessages(session.conversationId);
          setMessages(
            history.messages.map((m) => ({
              ...m,
              deliveryStatus: 'sent',
            })),
          );

          connectSocket(session.conversationId);
          return session.conversationId;
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : 'Unable to start chat session. Please try again.';
          setError(message);
          throw err;
        } finally {
          setIsInitializing(false);
          initPromiseRef.current = null;
        }
      })();

      initPromiseRef.current = promise;
      return promise;
    },
    [connectSocket],
  );

  useEffect(() => {
    if (isOpen && !activeConversationIdRef.current) {
      void ensureInitialized().catch(() => undefined);
    }
  }, [isOpen, ensureInitialized]);

  useEffect(() => {
    return () => {
      disconnectSocket();
    };
  }, [disconnectSocket]);

  const submitMessageText = useCallback(
    async (rawText: string, existingClientMessageId?: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isSending) return;
      if (trimmed.length > MAX_PORTFOLIO_MESSAGE_LENGTH) {
        setError(
          `Message must be ${MAX_PORTFOLIO_MESSAGE_LENGTH} characters or fewer.`,
        );
        return;
      }

      setError(null);
      const clientMessageId = existingClientMessageId ?? generateClientId();

      let targetConversationId = activeConversationIdRef.current;
      if (!targetConversationId) {
        try {
          targetConversationId = await ensureInitialized();
        } catch {
          return;
        }
      }

      const optimisticMessage: PortfolioChatMessage = {
        id: `optimistic-${clientMessageId}`,
        conversationId: targetConversationId,
        sender: 'visitor',
        message: trimmed,
        clientMessageId,
        createdAt: new Date().toISOString(),
        deliveryStatus: 'sending',
      };

      setMessages((prev) => mergeChatMessages(prev, optimisticMessage));
      setIsSending(true);
      setIsBotTyping(true);

      const attemptSend = async (convId: string) =>
        sendPortfolioMessage({
          conversationId: convId,
          message: trimmed,
          clientMessageId,
        });

      try {
        let response;
        try {
          response = await attemptSend(targetConversationId);
        } catch (err) {
          if (err instanceof PortfolioChatApiError && err.statusCode === 401) {
            const freshConvId = await ensureInitialized(true);
            targetConversationId = freshConvId;
            setMessages((prev) =>
              mergeChatMessages(prev, {
                ...optimisticMessage,
                conversationId: freshConvId,
              }),
            );
            response = await attemptSend(freshConvId);
          } else {
            throw err;
          }
        }

        setMessages((prev) => {
          let next = mergeChatMessages(prev, response.visitorMessage);
          next = mergeChatMessages(next, response.botMessage);
          return next;
        });
      } catch (err) {
        if (err instanceof PortfolioChatApiError && err.visitorMessage) {
          const failedServerVisitor: PortfolioChatMessage = {
            ...err.visitorMessage,
            deliveryStatus: 'failed',
          };
          setMessages((prev) => mergeChatMessages(prev, failedServerVisitor));
        } else {
          setMessages((prev) =>
            prev.map((m) =>
              m.clientMessageId === clientMessageId
                ? { ...m, deliveryStatus: 'failed' }
                : m,
            ),
          );
        }

        const errMsg =
          err instanceof Error
            ? err.message
            : 'Unable to send your message. Please try again.';
        setError(errMsg);
      } finally {
        setIsSending(false);
        setIsBotTyping(false);
      }
    },
    [ensureInitialized, isSending],
  );

  const retryFailedMessage = useCallback(
    async (msg: PortfolioChatMessage) => {
      if (isSending) return;
      await submitMessageText(
        msg.message,
        msg.clientMessageId ?? generateClientId(),
      );
    },
    [isSending, submitMessageText],
  );

  const resetSession = useCallback(async () => {
    setError(null);
    setIsBotTyping(false);
    disconnectSocket();
    try {
      await endPortfolioSession();
    } catch {
      // Ignore revoke errors and start a clean session anyway.
    }
    activeConversationIdRef.current = null;
    setConversationId(null);
    setMessages([]);
    await ensureInitialized(true).catch(() => undefined);
  }, [disconnectSocket, ensureInitialized]);

  const reloadHistory = useCallback(async () => {
    setError(null);
    if (!activeConversationIdRef.current) {
      await ensureInitialized().catch(() => undefined);
      return;
    }
    try {
      const res = await fetchPortfolioMessages(activeConversationIdRef.current);
      setMessages(
        res.messages.map((m) => ({
          ...m,
          deliveryStatus: 'sent',
        })),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to refresh messages.',
      );
    }
  }, [ensureInitialized]);

  return {
    conversationId,
    messages,
    isInitializing,
    isSending,
    isBotTyping,
    isSocketConnected,
    error,
    clearError: () => setError(null),
    sendMessage: (text: string) => submitMessageText(text),
    retryFailedMessage,
    resetSession,
    reloadHistory,
  };
}
