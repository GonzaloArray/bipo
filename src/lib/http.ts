export interface FetchRetryOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
  fetchImpl?: typeof fetch;
}

const RETRYABLE_STATUSES = new Set([408, 429, 502, 503, 504]);

function sleep(ms: number, signal?: AbortSignal | null): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new Error('Aborted'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason ?? new Error('Aborted'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Resilient fetch wrapper with per-attempt AbortController timeout and bounded backoff retries
 * ONLY on transient network errors or retryable HTTP status codes (408/429/502/503/504).
 */
export async function fetchWithRetry(
  url: string,
  options: FetchRetryOptions = {},
): Promise<Response> {
  const {
    timeoutMs = 8000,
    retries = 1,
    retryDelayMs = 350,
    fetchImpl = fetch,
    signal: callerSignal,
    ...init
  } = options;

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    if (callerSignal?.aborted) {
      throw callerSignal.reason ?? new Error('Request aborted');
    }

    const controller = new AbortController();
    const onCallerAbort = () => controller.abort(callerSignal?.reason);
    callerSignal?.addEventListener('abort', onCallerAbort, { once: true });

    const timer = setTimeout(() => {
      controller.abort(new Error(`Request timeout after ${timeoutMs}ms`));
    }, timeoutMs);

    try {
      const res = await fetchImpl(url, { ...init, signal: controller.signal });
      clearTimeout(timer);
      callerSignal?.removeEventListener('abort', onCallerAbort);

      if (!RETRYABLE_STATUSES.has(res.status) || attempt === retries) {
        return res;
      }

      // Drain body before retrying to free underlying connection
      await res.body?.cancel().catch(() => {});
    } catch (err) {
      clearTimeout(timer);
      callerSignal?.removeEventListener('abort', onCallerAbort);
      lastError = err;

      // Never retry if caller explicitly cancelled
      if (callerSignal?.aborted || attempt === retries) {
        throw err;
      }
    }

    const backoff = retryDelayMs * Math.pow(2, attempt);
    await sleep(backoff, callerSignal);
  }

  throw lastError ?? new Error('Request failed');
}

export async function safeParseJson<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
