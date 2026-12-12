const { mocks } = require('./register.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');

// Small hook adapter: exercises the screen's async result ownership and rendered
// props, not native navigation, effects scheduling or physical-device behaviour.
let incoming = null, completion = null, effect, cleanup, previousIncoming;
const requests = [];
mocks.set('react', { ...React,
  useSyncExternalStore: () => incoming,
  useState: () => [completion, value => { completion = value; }],
  useEffect: callback => { effect = callback; },
});
mocks.set('react-native', { ActivityIndicator: 'spinner', Text: 'text' });
mocks.set('expo-router', { router: { replace() {} } });
mocks.set('@/auth/AuthProvider', { useAuth: () => ({ state: { session: null } }) });
mocks.set('@/auth/callback-inbox', { callbackInbox: { subscribe() {}, getSnapshot() {}, clear() {} } });
mocks.set('@/auth/runtime', { completeAuthCallback: callback => new Promise(resolve => requests.push({ callback, resolve })) });
mocks.set('@/components/AuthScreen', { AuthShell: 'shell', authStyles: { muted: {} } });
mocks.set('@/components/ActionButton', { ActionButton: 'button' });
const Screen = require('../src/app/auth/callback.tsx').default;

function render() {
  const tree = Screen();
  if (previousIncoming !== incoming) {
    cleanup?.();
    cleanup = effect();
    previousIncoming = incoming;
  }
  return tree.props;
}
function reset() {
  cleanup?.();
  incoming = completion = cleanup = previousIncoming = null;
  requests.length = 0;
}

test('a new callback immediately hides the previous result and waits for its own completion', async () => {
  reset();
  assert.equal(render().title, 'Check your sign-in link');
  incoming = { revision: 1, callback: { kind: 'fixture-a' } };
  assert.equal(render().title, 'Finishing sign-in');
  requests[0].resolve({ status: 'error', message: 'First link expired' });
  await Promise.resolve();
  assert.equal(render().description, 'First link expired');
  incoming = { revision: 2, callback: { kind: 'fixture-b' } };
  const pending = render();
  assert.equal(pending.title, 'Finishing sign-in');
  assert.notEqual(pending.description, 'First link expired');
  requests[1].resolve({ status: 'success', message: 'Completed' });
  await Promise.resolve();
  assert.equal(render().title, 'Ready to ride');
  incoming = null;
  assert.equal(render().title, 'Check your sign-in link');
});

test('late replaced or unmounted callbacks cannot overwrite the active result', async () => {
  reset();
  incoming = { revision: 3, callback: { kind: 'fixture-c' } };
  render();
  incoming = { revision: 4, callback: { kind: 'fixture-d' } };
  render();
  requests[1].resolve({ status: 'error', message: 'Current link error' });
  await Promise.resolve();
  requests[0].resolve({ status: 'success', message: 'Old completion' });
  await Promise.resolve();
  assert.equal(render().description, 'Current link error');
  incoming = { revision: 5, callback: { kind: 'fixture-e' } };
  render();
  cleanup();
  const before = completion;
  requests[2].resolve({ status: 'success', message: 'After unmount' });
  await Promise.resolve();
  assert.equal(completion, before);
});
