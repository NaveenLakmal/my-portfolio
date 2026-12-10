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

export interface BackendBaseUrlOptions {
  isDev?: boolean;
  origin?: string;
  protocol?: string;
  fallbackBaseUrl?: string;
}

function isCrossOriginUrl(targetUrl: string, origin: string | undefined): boolean {
  if (!origin || !/^https?:\/\//i.test(targetUrl)) {
    return false;
  }
  try {
    const targetHost = new URL(targetUrl).hostname.toLowerCase();
    const originHost = new URL(origin).hostname.toLowerCase();
    return targetHost !== originHost;
  } catch {
    return false;
  }
}

function normalizeConfiguredUrl(
  trimmed: string,
  protocolHint: string | undefined,
): string {
  if (trimmed === '/') {
    return '';
  }
  const withoutTrailingSlash = trimmed.replace(/\/+$/, '');
  if (withoutTrailingSlash.startsWith('//')) {
    const protocol =
      protocolHint === 'http:' || protocolHint === 'https:'
        ? protocolHint
        : 'https:';
    return `${protocol}${withoutTrailingSlash}`;
  }
  if (
    /^https?:\/\//i.test(withoutTrailingSlash) ||
    withoutTrailingSlash.startsWith('/')
  ) {
    return withoutTrailingSlash;
  }
  const isLocalHost = /^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(
    withoutTrailingSlash,
  );
  return `${isLocalHost ? 'http' : 'https'}://${withoutTrailingSlash}`;
}

/**
 * Normalizes `VITE_API_BASE_URL` so bare hostnames (e.g. `api.naveenlakmal.me`)
 * resolve as absolute origins instead of browser-relative paths on the frontend host.
 * In local dev, cross-origin targets resolve to `''` so requests route through
 * Vite's same-origin proxy and preserve `SameSite=Lax` session cookies.
 */
export function resolveBackendBaseUrl(
  configuredValue: string | undefined,
  options: BackendBaseUrlOptions = {},
): string {
  const trimmed = configuredValue?.trim();
  let resolved: string;

  if (trimmed) {
    resolved = normalizeConfiguredUrl(trimmed, options.protocol);
    if (resolved === '' && trimmed === '/') {
      return '';
    }
  } else if (options.isDev) {
    resolved = 'http://localhost:3000';
  } else {
    return options.origin ?? '';
  }

  if (options.isDev && isCrossOriginUrl(resolved, options.origin)) {
    return '';
  }

  return resolved;
}

/**
 * Normalizes `VITE_VOICE_API_BASE_URL` for the dedicated Voice Backend (`/calling`).
 * Unlike `resolveBackendBaseUrl`, dev mode never collapses this to `''` because
 * Vite's `/socket.io` proxy targets the Chat Backend rather than the Voice Backend.
 */
export function resolveVoiceBackendBaseUrl(
  configuredValue: string | undefined,
  options: BackendBaseUrlOptions = {},
): string {
  const trimmed = configuredValue?.trim();
  if (trimmed) {
    return normalizeConfiguredUrl(trimmed, options.protocol);
  }
  if (options.isDev) {
    return 'http://localhost:3002';
  }
  return options.fallbackBaseUrl ?? options.origin ?? '';
}

export function getBackendBaseUrl(): string {
  return resolveBackendBaseUrl(
    import.meta.env.VITE_API_BASE_URL as string | undefined,
    {
      isDev: import.meta.env.DEV,
      origin: typeof window !== 'undefined' ? window.location.origin : '',
      protocol: typeof window !== 'undefined' ? window.location.protocol : undefined,
    },
  );
}

export function getVoiceBackendBaseUrl(): string {
  return resolveVoiceBackendBaseUrl(
    import.meta.env.VITE_VOICE_API_BASE_URL as string | undefined,
    {
      isDev: import.meta.env.DEV,
      origin: typeof window !== 'undefined' ? window.location.origin : '',
      protocol: typeof window !== 'undefined' ? window.location.protocol : undefined,
      fallbackBaseUrl: getBackendBaseUrl(),
    },
  );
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

export async function fetchPortfolioCallToken(): Promise<string | null> {
  const baseUrl = getBackendBaseUrl();
  try {
    const res = await fetch(`${baseUrl}/api/v1/portfolio-chat/call-token`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as { callToken?: unknown };
    return typeof payload?.callToken === 'string' && payload.callToken.trim()
      ? payload.callToken.trim()
      : null;
  } catch {
    return null;
  }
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
