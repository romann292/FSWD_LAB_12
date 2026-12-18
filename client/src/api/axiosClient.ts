import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { User } from '../types';

/**
 * Lab 12 – Axios HTTP client
 * --------------------------------------------------------------
 * A single, pre-configured Axios instance that connects the React
 * front end to the NestJS back end (http://localhost:3000/api).
 *
 * - baseURL comes from VITE_API_URL (falls back to "/api", which the
 *   Vite dev server proxies to the NestJS server on port 3000).
 * - Request interceptor attaches the JWT access token.
 * - Response interceptor unwraps NestJS { success, data } envelopes,
 *   converts backend errors into readable messages, and silently
 *   rotates the access token with /auth/refresh on a 401.
 */

export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL?.trim() || '/api';

const ACCESS_TOKEN_KEY = 'novastore_token';
const REFRESH_TOKEN_KEY = 'novastore_refresh_token';

/* ----------------------------- token storage ----------------------------- */

type TokenListener = (accessToken: string | null) => void;
const tokenListeners = new Set<TokenListener>();

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string | null): void {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Storage unavailable (private mode, etc.) – ignore
  }
}

export const tokenStorage = {
  getAccessToken: (): string | null => safeGet(ACCESS_TOKEN_KEY),
  getRefreshToken: (): string | null => safeGet(REFRESH_TOKEN_KEY),

  setTokens(accessToken: string, refreshToken?: string | null): void {
    safeSet(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken !== undefined) safeSet(REFRESH_TOKEN_KEY, refreshToken);
    tokenListeners.forEach((listener) => listener(accessToken));
  },

  clear(): void {
    safeSet(ACCESS_TOKEN_KEY, null);
    safeSet(REFRESH_TOKEN_KEY, null);
    tokenListeners.forEach((listener) => listener(null));
  },

  /** Lets React state follow token changes made by the interceptor. */
  subscribe(listener: TokenListener): () => void {
    tokenListeners.add(listener);
    return () => {
      tokenListeners.delete(listener);
    };
  },
};

/* ------------------------------ error helper ----------------------------- */

interface NestErrorBody {
  success?: false;
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

/** Converts any Axios / network error into a user-friendly Error. */
export function toApiError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<NestErrorBody>;
    if (err.response) {
      const body = err.response.data;
      const raw = body?.message ?? body?.error;
      const message = Array.isArray(raw)
        ? raw.join(', ')
        : raw || `Request failed with status ${err.response.status}`;
      const apiError = new Error(message) as Error & { status?: number };
      apiError.status = err.response.status;
      return apiError;
    }
    if (err.code === 'ECONNABORTED') {
      return new Error('The server took too long to respond. Please try again.');
    }
    return new Error('Cannot reach the NovaStore server. Is the backend running?');
  }
  return error instanceof Error ? error : new Error('Unexpected error');
}

/* ---------------------------- axios instance ----------------------------- */

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request interceptor: attach the Bearer token when the call didn't set one.
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStorage.getAccessToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor (success): unwrap NestJS { success: true, data } envelope.
function unwrapEnvelope(response: AxiosResponse): AxiosResponse {
  const body = response.data;
  if (body && typeof body === 'object' && 'success' in body && 'data' in body) {
    response.data = body.data;
  }
  return response;
}

// Response interceptor (error): refresh the access token once on 401.
type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) throw new Error('No refresh token');

  // Plain axios (not apiClient) so this call never loops through the interceptor.
  const res = await axios.post<{
    success: boolean;
    data: { user: User; accessToken: string; refreshToken: string };
  }>(`${API_BASE_URL}/auth/refresh`, { refreshToken }, { timeout: 10000 });

  const { accessToken, refreshToken: nextRefresh } = res.data.data;
  tokenStorage.setTokens(accessToken, nextRefresh);
  return accessToken;
}

async function handleResponseError(error: AxiosError): Promise<AxiosResponse> {
  const original = error.config as RetriableConfig | undefined;
  const url = original?.url ?? '';
  const isAuthCall = /\/auth\/(login|signup|register|refresh)/.test(url);

  if (
    error.response?.status === 401 &&
    original &&
    !original._retry &&
    !isAuthCall &&
    tokenStorage.getRefreshToken()
  ) {
    original._retry = true;
    try {
      // Share one refresh call between parallel requests that failed together.
      refreshPromise = refreshPromise ?? refreshAccessToken();
      const newToken = await refreshPromise;
      original.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(original);
    } catch {
      tokenStorage.clear();
    } finally {
      refreshPromise = null;
    }
  }

  return Promise.reject(toApiError(error));
}

apiClient.interceptors.response.use(unwrapEnvelope, handleResponseError);

/** Builds the per-request Authorization header when a token is passed explicitly. */
export function authHeader(token?: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}
