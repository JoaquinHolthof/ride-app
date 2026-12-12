const { mocks } = require('./register.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createClient } = require('@supabase/supabase-js');
const { createSecureSessionStorage } = require('../src/auth/secure-storage.ts');
const { createAuthFetch } = require('../src/auth/auth-fetch.ts');
const { observeAuth, authAccess } = require('../src/auth/lifecycle.ts');
const tick = () => new Promise(resolve => setImmediate(resolve));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const deferred = () => { let resolve; const promise = new Promise(r => { resolve = r; }); return { promise, resolve }; };
const origin = 'https://fixture.supabase.co';
const authUrl = origin + '/auth/v1/token?grant_type=refresh_token';
const fixtureSession = { user: { id: 'fixture-a' } };
function storageHarness() {
  const values = new Map();
  const storage = createSecureSessionStorage({
    getItem: async key => values.get(key) ?? null,
    setItem: async (key, value) => { values.set(key, value); },
    removeItem: async key => { values.delete(key); },
  });
  return { values, storage };
}

test('production client uses lockless PKCE and the supplied secure adapter without a deprecation warning', async t => {
  const previous = [process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.EXPO_PUBLIC_SUPABASE_KEY];
  const h = storageHarness();
  let options, client;
  const warnings = [];
  t.mock.method(console, 'warn', (...args) => warnings.push(args.join(' ')));
  process.env.EXPO_PUBLIC_SUPABASE_URL = origin;
  process.env.EXPO_PUBLIC_SUPABASE_KEY = 'sb_publishable_fixture';
  mocks.set('react-native-url-polyfill/auto', {}); // Node already provides URL.
  mocks.set('react-native', { Platform: { OS: 'ios' } });
  mocks.set('./session-storage', { sessionStorage: h.storage });
  mocks.set('@supabase/supabase-js', { createClient: (url, key, config) => {
    options = config; return createClient(url, key, config);
  } });
  try {
    client = require('../src/auth/client.ts').supabase;
    await client.auth.getSession();
    assert.equal(client.auth.lock, null);
    assert.equal(options.auth.storage, h.storage);
    assert.equal(options.auth.persistSession, true);
    assert.equal(options.auth.flowType, 'pkce');
    assert.equal(options.auth.autoRefreshToken, false);
    assert.equal(options.auth.detectSessionInUrl, false);
    assert.equal(typeof options.global.fetch, 'function');
    assert.equal('lock' in options.auth, false);
    assert.equal('lockAcquireTimeout' in options.auth, false);
    assert.equal(warnings.length, 0);
  } finally {
    await client?.auth.dispose();
    for (const key of ['react-native-url-polyfill/auto', 'react-native', './session-storage', '@supabase/supabase-js']) mocks.delete(key);
    for (const [i, key] of ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_SUPABASE_KEY'].entries()) {
      if (previous[i] === undefined) delete process.env[key]; else process.env[key] = previous[i];
    }
  }
});

test('stalled auth transport aborts and settles even when fetch ignores cancellation', async () => {
  const pending = deferred(); let signal, calls = 0;
  const fetch = createAuthFetch(origin, (_, init) => { calls++; signal = init.signal; return pending.promise; }, 10);
  await assert.rejects(fetch(authUrl), /Authentication connection failed/);
  assert.equal(signal.aborted, true);
  assert.equal(calls, 1); // No app-owned retry loop.
  pending.resolve(new Response('{}'));
  await tick(); // Late response has no consumer/commit path and no unhandled rejection.
});

test('auth deadline also covers a stalled response body', async () => {
  let signal;
  const fetch = createAuthFetch(origin, async (_, init) => {
    signal = init.signal;
    return { text: () => new Promise(() => {}) };
  }, 10);
  await assert.rejects(fetch(authUrl), /Authentication connection failed/);
  assert.equal(signal.aborted, true);
});

test('auth transport honours cancellation and sanitizes native errors', async () => {
  let calls = 0, signal;
  const fetch = createAuthFetch(origin, (_, init) => { calls++; signal = init.signal; return new Promise(() => {}); });
  const aborted = new AbortController(); aborted.abort('fixture-private');
  await assert.rejects(fetch(authUrl, { signal: aborted.signal }), /Authentication connection failed/);
  assert.equal(calls, 0);
  const controller = new AbortController();
  const pending = fetch(new Request(authUrl, { signal: controller.signal }));
  controller.abort('fixture-private');
  await assert.rejects(pending, error => !/fixture-private/.test(error.message));
  assert.equal(signal.aborted, true);
  const failing = createAuthFetch(origin, async () => { throw new Error('fixture-private-host-and-token'); });
  await assert.rejects(failing(authUrl), error => error.message === 'Authentication connection failed. Check your connection and try again.');
});

test('auth transport preserves server errors and leaves favourites transport untouched', async () => {
  const response = new Response('{"error_code":"invalid_credentials"}', { status: 400,
    headers: { 'content-type': 'application/json', 'x-supabase-api-version': '2024-01-01' } });
  const wrapped = createAuthFetch(origin, async () => response);
  const result = await wrapped(authUrl);
  assert.equal(result.status, 400);
  assert.equal(result.headers.get('x-supabase-api-version'), '2024-01-01');
  assert.deepEqual(await result.json(), { error_code: 'invalid_credentials' });
  const empty = await createAuthFetch(origin, async () => new Response(null, { status: 204 }))(authUrl);
  assert.equal(empty.status, 204);
  const original = new Response('[]'); let inputSeen, initSeen;
  const passthrough = createAuthFetch(origin, async (input, init) => { inputSeen = input; initSeen = init; return original; });
  const init = { signal: new AbortController().signal };
  const url = origin + '/rest/v1/favourites';
  assert.equal(await passthrough(url, init), original);
  assert.equal(inputSeen, url); assert.equal(initSeen, init);
});

function lifecycleHarness(timeout = 15_000, authOverrides = {}) {
  let callback, change;
  const restore = deferred(), states = [], refresh = [];
  const auth = {
    getSession: () => restore.promise,
    onAuthStateChange: cb => { callback = cb; return { data: { subscription: { unsubscribe() {} } } }; },
    startAutoRefresh: async () => { refresh.push('start'); },
    stopAutoRefresh: async () => { refresh.push('stop'); }, ...authOverrides,
  };
  const visibility = { currentState: 'active', addEventListener: (_, cb) => { change = cb; return { remove() {} }; } };
  const stop = observeAuth(auth, state => states.push(state), visibility, timeout);
  return { restore, states, refresh, stop, auth, visibility, emit: (...args) => callback(...args), change: state => change(state) };
}

test('stalled restoration exposes existing Retry state and ignores late restore completion', async () => {
  const h = lifecycleHarness(10);
  try {
    await delay(20);
    assert.equal(h.states.at(-1).status, 'error');
    assert.equal(authAccess(h.states.at(-1)).protected, false);
    assert.deepEqual(h.refresh, ['stop']);
    h.restore.resolve({ data: { session: fixtureSession }, error: null }); await tick();
    assert.equal(h.states.at(-1).status, 'error');
    // A genuinely newer successful login can still recover without losing its session.
    h.emit('SIGNED_IN', fixtureSession); await tick();
    assert.equal(h.states.at(-1).session, fixtureSession);
    assert.deepEqual(h.refresh, ['stop', 'start']);
  } finally { h.stop(); }
});

test('failed restoration never starts refresh; duplicate and superseded AppState events do not restart it', async () => {
  const h = lifecycleHarness();
  try {
    h.restore.resolve({ data: { session: null }, error: new Error('fixture-private') }); await tick();
    h.change('active'); h.change('active'); await tick();
    assert.deepEqual(h.refresh, ['stop']);
    h.emit('SIGNED_IN', fixtureSession); await tick();
    h.change('active'); h.change('active'); await tick();
    assert.deepEqual(h.refresh, ['stop', 'start']);
    h.change('background'); h.change('active'); h.change('background'); await tick();
    assert.deepEqual(h.refresh, ['stop', 'start', 'stop']);
    h.emit('SIGNED_OUT', null); h.change('active'); await tick();
    assert.equal(h.refresh.at(-1), 'stop');
    assert.doesNotMatch(JSON.stringify(h.states), /fixture-private/);
  } finally { h.stop(); }
});

test('retry observer waits for prior cleanup before starting singleton refresh', async () => {
  const heldStop = deferred(), calls = []; let block = true;
  const h = lifecycleHarness(15_000, {
    stopAutoRefresh: async () => { calls.push('stop'); if (block) { block = false; await heldStop.promise; } },
    startAutoRefresh: async () => { calls.push('start'); },
  });
  await tick(); h.stop();
  const secondStates = [];
  const stopSecond = observeAuth(h.auth, state => secondStates.push(state), h.visibility);
  try {
    h.restore.resolve({ data: { session: fixtureSession }, error: null }); await tick();
    assert.deepEqual(calls, ['stop']);
    heldStop.resolve(); await tick();
    assert.equal(calls.at(-1), 'start');
    assert.equal(secondStates.at(-1).session, fixtureSession);
    assert.equal(h.states.length, 0);
  } finally { heldStop.resolve(); stopSecond(); }
});

function sessionResponse(user = 'fixture-a', generation = 'login') {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const access_token = [Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url'),
    Buffer.from(JSON.stringify({ sub: user, exp, role: 'authenticated' })).toString('base64url'), 'fixture-signature'].join('.');
  return new Response(JSON.stringify({ access_token, refresh_token: `${user}-${generation}`, token_type: 'bearer',
    expires_in: 3600, user: { id: user, aud: 'authenticated', app_metadata: {}, user_metadata: {} } }),
  { headers: { 'content-type': 'application/json' } });
}
async function sdkHarness(refresh) {
  const h = storageHarness(); let loginUser = 'fixture-a', refreshCalls = 0;
  const client = createClient(origin, 'sb_publishable_fixture', {
    auth: { storage: h.storage, autoRefreshToken: false, persistSession: true, detectSessionInUrl: false, flowType: 'pkce' },
    global: { fetch: createAuthFetch(origin, async url => {
      if (String(url).includes('grant_type=refresh_token')) { refreshCalls++; return refresh(); }
      if (String(url).includes('/logout')) return new Response('{}');
      return sessionResponse(loginUser);
    }) },
  });
  const login = async user => { loginUser = user; return client.auth.signInWithPassword({ email: 'fixture@example.test', password: 'fixture-password' }); };
  assert.equal((await login('fixture-a')).error, null);
  return { ...h, client, login, calls: () => refreshCalls };
}

test('lockless concurrent refresh calls share one request and persist complete secure chunks', async () => {
  const held = deferred(), started = deferred();
  const h = await sdkHarness(() => { started.resolve(); return held.promise; });
  try {
    const first = h.client.auth.refreshSession(); await started.promise;
    const second = h.client.auth.refreshSession(); await tick();
    assert.equal(h.calls(), 1);
    held.resolve(sessionResponse('fixture-a', 'rotated'));
    const results = await Promise.all([first, second]);
    for (const result of results) assert.equal(result.error, null);
    assert.equal((await h.client.auth.getSession()).data.session.refresh_token, 'fixture-a-rotated');
    assert.ok(h.values.size > 1);
  } finally { held.resolve(sessionResponse()); await h.client.auth.dispose(); }
});

for (const action of ['sign-out', 'account-switch']) {
  test(`lockless delayed refresh cannot undo ${action}`, async () => {
    const held = deferred(), started = deferred();
    const h = await sdkHarness(() => { started.resolve(); return held.promise; });
    const events = [];
    h.client.auth.onAuthStateChange((event, session) => { events.push([event, session?.user.id]); });
    try {
      const refreshing = h.client.auth.refreshSession(); await started.promise;
      if (action === 'sign-out') assert.equal((await h.client.auth.signOut({ scope: 'local' })).error, null);
      else assert.equal((await h.login('fixture-b')).error, null);
      held.resolve(sessionResponse('fixture-a', 'late'));
      assert.equal((await refreshing).error.name, 'AuthRefreshDiscardedError');
      const current = (await h.client.auth.getSession()).data.session;
      assert.equal(current?.user.id ?? null, action === 'sign-out' ? null : 'fixture-b');
      assert.equal(events.some(([event]) => event === 'TOKEN_REFRESHED'), false);
      if (action === 'sign-out') assert.equal(h.values.size, 0);
    } finally { held.resolve(sessionResponse()); await h.client.auth.dispose(); }
  });
}

test('retryable refresh failure preserves secure session and SDK cooldown prevents serial request storms', async t => {
  let clock = Date.now();
  t.mock.method(Date, 'now', () => clock);
  const logged = [];
  t.mock.method(console, 'error', value => logged.push(String(value)));
  const h = await sdkHarness(() => {
    clock += 31_000; // Model a failed request that consumed the SDK's retry budget.
    throw new TypeError('fixture-private-host');
  });
  try {
    const result = await h.client.auth.refreshSession();
    assert.equal(result.error.name, 'AuthRetryableFetchError');
    const stored = JSON.stringify([...h.values]);
    for (let i = 0; i < 10; i++) assert.equal((await h.client.auth.refreshSession()).error.name, 'AuthRetryableFetchError');
    assert.equal(h.calls(), 1);
    assert.equal(JSON.stringify([...h.values]), stored);
    assert.equal((await h.client.auth.getSession()).data.session.user.id, 'fixture-a');
    clock += 60_001;
    await h.client.auth.refreshSession();
    assert.equal(h.calls(), 2);
    assert.doesNotMatch(logged.join(' '), /fixture-private-host/);
  } finally { await h.client.auth.dispose(); }
});

test('fast DNS-like failures use bounded SDK exponential backoff rather than an immediate retry loop', async t => {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'], now: Date.now() });
  t.mock.method(console, 'error', () => {});
  const h = await sdkHarness(() => { throw new TypeError('fixture-network-failure'); });
  try {
    const pending = h.client.auth.refreshSession();
    await tick();
    assert.equal(h.calls(), 1);
    for (const [index, backoff] of [200, 400, 800, 1600, 3200, 6400, 12800].entries()) {
      t.mock.timers.tick(backoff - 1); await tick();
      assert.equal(h.calls(), index + 1);
      t.mock.timers.tick(1); await tick();
      assert.equal(h.calls(), index + 2);
    }
    assert.equal((await pending).error.name, 'AuthRetryableFetchError');
    assert.equal(h.calls(), 8);
    await h.client.auth.refreshSession();
    assert.equal(h.calls(), 8); // Same-token cooldown follows the bounded retry cycle.
  } finally { await h.client.auth.dispose(); }
});

test('expired-session network failure stays recoverable without deleting secure persistence', async t => {
  let clock = Date.now();
  t.mock.method(Date, 'now', () => clock);
  t.mock.method(console, 'error', () => {});
  const h = await sdkHarness(() => { clock += 31_000; throw new TypeError('fixture-network-failure'); });
  try {
    const stored = JSON.stringify([...h.values]);
    clock += 3_601_000;
    const result = await h.client.auth.getSession();
    assert.equal(result.error.name, 'AuthRetryableFetchError');
    assert.equal(result.data.session, null);
    assert.equal(JSON.stringify([...h.values]), stored);
    await h.client.auth.getSession();
    assert.equal(h.calls(), 1);
  } finally { await h.client.auth.dispose(); }
});

test('legacy processLock reproduces the reported zero-ms warning under contention', async t => {
  const { processLock } = require('@supabase/supabase-js');
  const warnings = [], held = deferred(), started = deferred();
  t.mock.method(console, 'warn', message => warnings.push(message));
  const first = processLock('fixture-runtime-warning', -1, () => { started.resolve(); return held.promise; });
  try {
    await started.promise;
    await assert.rejects(processLock('fixture-runtime-warning', 0, async () => {}), error => error.isAcquireTimeout);
    assert.match(warnings.join(' '), /acquisition timed out after 0ms/);
  } finally { held.resolve(); await first; }
});
