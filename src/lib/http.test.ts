import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fetchWithRetry, safeParseJson } from './http';

describe('fetchWithRetry', () => {
  it('retries once on transient 503 and returns the successful response', async () => {
    let calls = 0;
    const mockFetch: typeof fetch = async () => {
      calls += 1;
      if (calls === 1) {
        return new Response('Service Unavailable', { status: 503 });
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    const res = await fetchWithRetry('https://example.test/ping', {
      fetchImpl: mockFetch,
      retries: 1,
      retryDelayMs: 5,
      timeoutMs: 500,
    });

    assert.equal(calls, 2);
    assert.equal(res.status, 200);
    assert.deepEqual(await safeParseJson<{ ok: boolean }>(res), { ok: true });
  });

  it('retries on transient network errors and succeeds on second attempt', async () => {
    let calls = 0;
    const mockFetch: typeof fetch = async () => {
      calls += 1;
      if (calls === 1) {
        throw new TypeError('fetch failed');
      }
      return new Response(JSON.stringify({ recovered: true }), { status: 200 });
    };

    const res = await fetchWithRetry('https://example.test/recover', {
      fetchImpl: mockFetch,
      retries: 1,
      retryDelayMs: 5,
      timeoutMs: 500,
    });

    assert.equal(calls, 2);
    assert.deepEqual(await safeParseJson<{ recovered: boolean }>(res), {
      recovered: true,
    });
  });

  it('does NOT retry non-retryable 400 client errors', async () => {
    let calls = 0;
    const mockFetch: typeof fetch = async () => {
      calls += 1;
      return new Response(JSON.stringify({ error: 'bad_request' }), {
        status: 400,
      });
    };

    const res = await fetchWithRetry('https://example.test/bad', {
      fetchImpl: mockFetch,
      retries: 2,
      retryDelayMs: 5,
      timeoutMs: 500,
    });

    assert.equal(calls, 1);
    assert.equal(res.status, 400);
  });

  it('aborts cleanly when request exceeds timeoutMs', async () => {
    const mockFetch: typeof fetch = (_input, init) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(init.signal?.reason ?? new Error('Aborted'));
        });
      });

    await assert.rejects(
      () =>
        fetchWithRetry('https://example.test/slow', {
          fetchImpl: mockFetch,
          retries: 0,
          timeoutMs: 25,
        }),
      /timeout/i,
    );
  });

  it('does NOT retry when caller explicitly aborts', async () => {
    let calls = 0;
    const caller = new AbortController();
    const mockFetch: typeof fetch = (_input, init) => {
      calls += 1;
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(init.signal?.reason ?? new Error('Caller aborted'));
        });
        caller.abort(new Error('User closed drawer'));
      });
    };

    await assert.rejects(
      () =>
        fetchWithRetry('https://example.test/cancel', {
          fetchImpl: mockFetch,
          retries: 2,
          retryDelayMs: 5,
          timeoutMs: 500,
          signal: caller.signal,
        }),
      /User closed drawer/,
    );
    assert.equal(calls, 1);
  });
});

describe('safeParseJson', () => {
  it('returns null instead of throwing on HTML 502 error body', async () => {
    const htmlRes = new Response('<html><body>502 Bad Gateway</body></html>', {
      status: 502,
      headers: { 'Content-Type': 'text/html' },
    });

    const parsed = await safeParseJson<{ ok: boolean }>(htmlRes);
    assert.equal(parsed, null);
  });
});
