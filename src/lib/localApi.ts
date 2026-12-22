// VidyaGram - Local SQLite Backend Sync Helper (zero-dependency, fail-silent fallback)

export type StorageMode = 'local-sqlite' | 'local-storage';

export interface LocalStateMeta {
  updatedAt: string;
  version: number;
}

export interface LocalStateSnapshot {
  accounts?: any[];
  accountDataMap?: Record<string, any>;
  classes?: any[];
  liveSessions?: any[];
  recordings?: any[];
  materials?: any[];
  quizzes?: any[];
  doubts?: any[];
  scholarships?: any[];
  feedbacks?: any[];
  libraryBooks?: any[];
  schoolSettings?: Record<string, any>;
  attendanceThreshold?: number;
  leaderboardEnabled?: boolean;
  homework?: any[];
  notices?: any[];
  syllabusUnits?: any[];
  teacherRemarks?: any[];
  meta?: LocalStateMeta;
}

interface SyncOptions {
  onOffline?: () => void;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 1200;
const FULL_STATE_DEBOUNCE_MS = 400;

let pendingPushTimer: number | null = null;
let pendingSnapshot: LocalStateSnapshot | null = null;
let pendingOptions: SyncOptions | undefined;

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

function normalizeLocalPath(path: string): string {
  if (path.startsWith('/api/local/')) return path;
  if (path.startsWith('/')) return `/api/local${path}`;
  return `/api/local/${path}`;
}

export async function checkLocalBackend(timeoutMs: number = DEFAULT_TIMEOUT_MS): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(
      '/api/local/health',
      { method: 'GET', headers: { Accept: 'application/json' }, cache: 'no-store' },
      timeoutMs
    );
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data && data.ok === true && data.storage === 'sqlite');
  } catch {
    return false;
  }
}

export async function fetchLocalState(
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<LocalStateSnapshot | null> {
  try {
    const res = await fetchWithTimeout(
      '/api/local/state',
      { method: 'GET', headers: { Accept: 'application/json' }, cache: 'no-store' },
      timeoutMs
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data || typeof data !== 'object' || !Array.isArray(data.accounts)) {
      return null;
    }
    return data as LocalStateSnapshot;
  } catch {
    return null;
  }
}

export async function syncLocalEndpoint<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
  options?: SyncOptions
): Promise<T | null> {
  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    const init: RequestInit = { method: method.toUpperCase(), headers };
    if (body !== undefined && init.method !== 'GET' && init.method !== 'HEAD') {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    const res = await fetchWithTimeout(
      normalizeLocalPath(path),
      init,
      options?.timeoutMs ?? DEFAULT_TIMEOUT_MS
    );
    if (!res.ok) {
      if (res.status >= 500 || res.status === 404) {
        options?.onOffline?.();
      }
      return null;
    }
    if (res.status === 204) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    return (await res.json()) as T;
  } catch {
    options?.onOffline?.();
    return null;
  }
}

export function pushFullState(
  snapshot: LocalStateSnapshot,
  options?: SyncOptions & { immediate?: boolean }
): void {
  pendingSnapshot = snapshot;
  pendingOptions = options;

  const flush = () => {
    const payload = pendingSnapshot;
    const opts = pendingOptions;
    pendingSnapshot = null;
    pendingOptions = undefined;
    pendingPushTimer = null;
    if (!payload) return;
    void syncLocalEndpoint('PUT', '/api/local/state', payload, {
      onOffline: opts?.onOffline,
      timeoutMs: opts?.timeoutMs ?? 2500,
    });
  };

  if (pendingPushTimer !== null) {
    globalThis.clearTimeout(pendingPushTimer);
    pendingPushTimer = null;
  }

  if (options?.immediate) {
    flush();
    return;
  }

  pendingPushTimer = globalThis.setTimeout(flush, FULL_STATE_DEBOUNCE_MS);
}

export function cancelPendingFullStatePush(): void {
  if (pendingPushTimer !== null) {
    globalThis.clearTimeout(pendingPushTimer);
    pendingPushTimer = null;
  }
  pendingSnapshot = null;
  pendingOptions = undefined;
}
