export type ChatSender = 'visitor' | 'user' | 'bot';

export interface PortfolioChatMessage {
  id: string;
  conversationId: string;
  sender: ChatSender;
  message: string;
  clientMessageId?: string | null;
  createdAt: string;
  deliveryStatus?: 'sending' | 'sent' | 'failed';
}

export interface PortfolioSessionResponse {
  visitorId: string;
  conversationId: string;
  expiresAt: string;
  restored: boolean;
}

export interface PortfolioMessagesResponse {
  conversationId: string;
  messages: PortfolioChatMessage[];
}

export interface SendMessageResponse {
  conversationId: string;
  visitorMessage: PortfolioChatMessage;
  botMessage: PortfolioChatMessage;
  deduplicated?: boolean;
}

export class PortfolioChatApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly retryable: boolean = false,
    public readonly visitorMessage?: PortfolioChatMessage,
  ) {
    super(message);
    this.name = 'PortfolioChatApiError';
  }
}

export function getBackendBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (import.meta.env.DEV) {
    return 'http://localhost:3000';
  }
  return typeof window !== 'undefined' ? window.location.origin : '';
}

async function parseErrorResponse(res: Response): Promise<PortfolioChatApiError> {
  let payload: Record<string, unknown> | null = null;
  try {
    payload = (await res.json()) as Record<string, unknown>;
  } catch {
    payload = null;
  }

  const rawMessage = payload?.message;
  const message =
    typeof rawMessage === 'string'
      ? rawMessage
      : Array.isArray(rawMessage) && typeof rawMessage[0] === 'string'
        ? rawMessage[0]
        : res.status === 429
          ? 'You are sending messages too quickly. Please wait a moment.'
          : res.status === 401
            ? 'Your chat session expired. Starting a fresh session...'
            : 'Unable to reach the assistant right now. Please try again.';

  const retryable = Boolean(payload?.retryable) || res.status >= 500;
  const visitorMessage = payload?.visitorMessage as
    | PortfolioChatMessage
    | undefined;

  return new PortfolioChatApiError(message, res.status, retryable, visitorMessage);
}

export async function initPortfolioSession(): Promise<PortfolioSessionResponse> {
  const baseUrl = getBackendBaseUrl();
  const res = await fetch(`${baseUrl}/api/v1/portfolio-chat/session`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as PortfolioSessionResponse;
}

export async function endPortfolioSession(): Promise<void> {
  const baseUrl = getBackendBaseUrl();
  const res = await fetch(`${baseUrl}/api/v1/portfolio-chat/session`, {
    method: 'DELETE',
    credentials: 'include',
  });

  if (!res.ok && res.status !== 401) {
    throw await parseErrorResponse(res);
  }
}

export async function fetchPortfolioMessages(
  conversationId: string,
): Promise<PortfolioMessagesResponse> {
  const baseUrl = getBackendBaseUrl();
  const params = new URLSearchParams({ conversationId });
  const res = await fetch(
    `${baseUrl}/api/v1/portfolio-chat/messages?${params.toString()}`,
    {
      method: 'GET',
      credentials: 'include',
    },
  );

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as PortfolioMessagesResponse;
}

export async function sendPortfolioMessage(payload: {
  conversationId: string;
  message: string;
  clientMessageId: string;
}): Promise<SendMessageResponse> {
  const baseUrl = getBackendBaseUrl();
  const res = await fetch(`${baseUrl}/api/v1/portfolio-chat/messages`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as SendMessageResponse;
}
