export type ChatMessageRole = 'user' | 'assistant';

export type AiChatErrorCode =
  | 'EMPTY_MESSAGE'
  | 'HIGH_DEMAND'
  | 'OFFLINE'
  | 'BACKEND_UNAVAILABLE'
  | 'TIMEOUT'
  | 'CANCELLED'
  | 'UNKNOWN';

export interface ChatMessage {
  id: string;
  role: ChatMessageRole;
  content: string;
  timestamp: string;
  model?: string;
  error?: string;
  errorCode?: AiChatErrorCode;
  /** Original prompt text saved on assistant error messages to enable one-click retry */
  retryPrompt?: string;
}

export interface ChatConversation {
  id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Structured snapshot of connected farmer data prepared for future
 * context-aware backend enhancements.
 *
 * NOTE: The current FastAPI endpoint `POST /api/chat` accepts strictly
 * `{ "message": string }`. This interface is kept ready on the frontend
 * without altering the current backend request payload.
 */
export interface FarmAssistantContextSnapshot {
  farmerName: string | null;
  farmLocation: string | null;
  landAreaAcres: number | null;
  soilType: string | null;
  irrigationMethod: string | null;
  currentCrops: string | null;
  weather: {
    temperatureC: number | null;
    humidityPercent: number | null;
    locationName: string | null;
  } | null;
  latestSoilTest: {
    sampleLabel: string | null;
    testDate: string | null;
    nitrogen: number | null;
    phosphorus: number | null;
    potassium: number | null;
    soilPh: number | null;
    healthScore: number | null;
  } | null;
}

export interface AiChatSuccessResult {
  ok: true;
  response: string;
  model: string | null;
}

export interface AiChatErrorResult {
  ok: false;
  code: AiChatErrorCode;
  userMessage: string;
}

export type AiChatResult = AiChatSuccessResult | AiChatErrorResult;

interface FastApiChatResponse {
  success?: boolean;
  response?: unknown;
  model?: unknown;
  detail?: unknown;
}

const DEFAULT_LOCAL_BACKEND_URL = 'http://127.0.0.1:8000';
const REQUEST_TIMEOUT_MS = 45_000;
const STORAGE_PREFIX = 'agroveda_ai_conversations_';
const MAX_STORED_CONVERSATIONS = 40;

/**
 * Returns the configured FastAPI backend base URL with any trailing slash removed.
 * Configurable via VITE_AI_BACKEND_URL for both local development and hosted deployments.
 */
export function getAiBackendBaseUrl(): string {
  const configured = (import.meta.env.VITE_AI_BACKEND_URL as string | undefined)?.trim();
  const rawUrl = configured && configured.length > 0 ? configured : DEFAULT_LOCAL_BACKEND_URL;
  return rawUrl.replace(/\/+$/, '');
}

/**
 * Returns true if the current backend URL points to a localhost loopback address.
 */
export function isLocalBackendUrl(url: string = getAiBackendBaseUrl()): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === 'localhost' ||
      parsed.hostname === '::1'
    );
  } catch {
    return url.includes('127.0.0.1') || url.includes('localhost');
  }
}

/**
 * Sends a farmer's message to the existing Python FastAPI backend (`POST /api/chat`).
 *
 * Strictly sends `{ "message": "<trimmed>" }` to match the existing backend schema.
 * Never calls Gemini directly from the frontend and never returns fabricated responses.
 */
export async function sendChatMessage(
  message: string,
  externalSignal?: AbortSignal
): Promise<AiChatResult> {
  const trimmed = message.trim();
  if (!trimmed) {
    return {
      ok: false,
      code: 'EMPTY_MESSAGE',
      userMessage: 'Please enter a farming question before sending.',
    };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      ok: false,
      code: 'OFFLINE',
      userMessage: 'Unable to connect. Please check your internet connection.',
    };
  }

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const handleExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      return {
        ok: false,
        code: 'CANCELLED',
        userMessage: 'Request was cancelled.',
      };
    }
    externalSignal.addEventListener('abort', handleExternalAbort, { once: true });
  }

  const endpoint = `${getAiBackendBaseUrl()}/api/chat`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ message: trimmed }),
      signal: controller.signal,
    });

    if (res.status === 503) {
      return {
        ok: false,
        code: 'HIGH_DEMAND',
        userMessage: 'Our AI assistant is experiencing high demand. Please try again shortly.',
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        code: 'BACKEND_UNAVAILABLE',
        userMessage: 'AgroVeda AI is currently unavailable. Please try again.',
      };
    }

    let payload: FastApiChatResponse | null = null;
    try {
      payload = (await res.json()) as FastApiChatResponse;
    } catch {
      return {
        ok: false,
        code: 'BACKEND_UNAVAILABLE',
        userMessage: 'AgroVeda AI is currently unavailable. Please try again.',
      };
    }

    if (
      !payload ||
      payload.success !== true ||
      typeof payload.response !== 'string' ||
      payload.response.trim().length === 0
    ) {
      return {
        ok: false,
        code: 'BACKEND_UNAVAILABLE',
        userMessage: 'AgroVeda AI is currently unavailable. Please try again.',
      };
    }

    return {
      ok: true,
      response: payload.response.trim(),
      model: typeof payload.model === 'string' && payload.model.trim() ? payload.model.trim() : null,
    };
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (timedOut) {
        return {
          ok: false,
          code: 'TIMEOUT',
          userMessage: 'AgroVeda AI is taking longer than expected. Please try again.',
        };
      }
      return {
        ok: false,
        code: 'CANCELLED',
        userMessage: 'Request was cancelled.',
      };
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        ok: false,
        code: 'OFFLINE',
        userMessage: 'Unable to connect. Please check your internet connection.',
      };
    }

    return {
      ok: false,
      code: 'BACKEND_UNAVAILABLE',
      userMessage: 'AgroVeda AI is currently unavailable. Please try again.',
    };
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', handleExternalAbort);
    }
  }
}

export function createClientId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function deriveConversationTitle(firstMessage: string): string {
  const normalized = firstMessage.replace(/\s+/g, ' ').trim();
  if (!normalized) return 'New Conversation';
  return normalized.length > 52 ? `${normalized.slice(0, 52).trimEnd()}...` : normalized;
}

/**
 * Loads conversations strictly scoped to the authenticated user's ID.
 * Returns an empty array if no authenticated user ID is provided.
 */
export function loadUserConversations(userId: string | null | undefined): ChatConversation[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item): item is ChatConversation =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          item.userId === userId &&
          Array.isArray(item.messages)
      )
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  } catch {
    return [];
  }
}

/**
 * Persists conversations strictly under the authenticated user's ID key.
 */
export function saveUserConversations(
  userId: string | null | undefined,
  conversations: ChatConversation[]
): void {
  if (!userId) return;
  try {
    const scoped = conversations
      .filter((c) => c.userId === userId)
      .slice(0, MAX_STORED_CONVERSATIONS);
    localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(scoped));
  } catch {
    // Ignore browser storage quota restrictions gracefully
  }
}
