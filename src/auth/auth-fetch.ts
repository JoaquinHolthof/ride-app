export const AUTH_REQUEST_TIMEOUT_MS = 10_000;

// Only bound Supabase Auth requests. PostgREST/favourites keep their existing
// transport and cancellation. The SDK owns refresh retries, not this adapter.
export function createAuthFetch(
  projectUrl: string,
  fetcher: typeof fetch = (input, init) => fetch(input, init),
  timeoutMs = AUTH_REQUEST_TIMEOUT_MS,
): typeof fetch {
  const origin = new URL(projectUrl).origin;
  return async (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
    if (url.origin !== origin || !url.pathname.startsWith('/auth/v1/')) return fetcher(input, init);

    const controller = new AbortController();
    const signal = init?.signal ?? (typeof input === 'object' && 'signal' in input ? input.signal : undefined);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let onAbort: (() => void) | undefined;
    const interrupted = new Promise<never>((_, reject) => {
      onAbort = () => {
        // Do not reflect a native error, URL, request body or caller abort reason.
        reject(new TypeError('Authentication request was interrupted. Check your connection and try again.'));
        controller.abort();
      };
      signal?.addEventListener('abort', onAbort, { once: true });
      timer = setTimeout(onAbort, timeoutMs);
    });
    try {
      if (signal?.aborted) {
        onAbort!();
        return await interrupted;
      }
      const request = (async () => {
        const response = await fetcher(input, { ...init, signal: controller.signal });
        // Include response-body delivery in the deadline. Auth uses JSON, not
        // streaming; a headers-only response must not strand session refresh.
        const body = await response.text();
        return new Response([204, 205, 304].includes(response.status) ? null : body, {
          status: response.status, statusText: response.statusText, headers: response.headers,
        });
      })();
      // Some native transports don't settle promptly on abort. Racing also
      // prevents a late response from reaching the SDK and committing a session.
      return await Promise.race([request, interrupted]);
    } catch {
      throw new TypeError('Authentication connection failed. Check your connection and try again.');
    } finally {
      clearTimeout(timer);
      if (onAbort) signal?.removeEventListener('abort', onAbort);
    }
  };
}
