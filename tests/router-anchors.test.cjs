const { mocks } = require('./register.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const Screen = () => null;
const Tabs = Object.assign(() => null, { Screen });
mocks.set('expo-router', { Stack: Screen });
mocks.set('expo-router/js-tabs', { Tabs });
mocks.set('@/components/RideTabBar', { RideTabBar: Screen });
mocks.set('expo-constants', { expoConfig: {} });
const tabLayout = require('../src/app/(tabs)/_layout.tsx');
const exploreLayout = require('../src/app/(tabs)/(explore)/_layout.tsx');
const savedLayout = require('../src/app/(tabs)/(saved)/_layout.tsx');
// Exercise the installed SDK's route tree, anchor reader and state seeding.
// Native screen rendering remains outside this Node test.
const { getRoutes } = require('expo-router/build/getRoutesCore');
const { getLayoutAnchor } = require('expo-router/build/layoutAnchor');
const { createSeededNavigationState } = require('expo-router/build/global-state/createSeededNavigationState');
const modules = {
  './_layout.tsx': { default: Screen },
  './login.tsx': { default: Screen },
  './auth/callback.tsx': { default: Screen },
  './(tabs)/_layout.tsx': tabLayout,
  './(tabs)/(explore)/_layout.tsx': exploreLayout,
  './(tabs)/(explore)/index.tsx': { default: Screen },
  './(tabs)/(explore)/station/[id].tsx': { default: Screen },
  './(tabs)/(saved)/_layout.tsx': savedLayout,
  './(tabs)/(saved)/saved.tsx': { default: Screen },
  './(tabs)/(saved)/station/[id].tsx': { default: Screen },
  './(tabs)/account.tsx': { default: Screen },
};
function tree() {
  const context = path => modules[path];
  context.keys = () => Object.keys(modules);
  return getRoutes(context, { platform: 'ios', importMode: 'sync' });
}

test('SDK 58 reads all three production anchors without deprecated-setting warnings', t => {
  const warnings = [];
  t.mock.method(console, 'warn', (...args) => warnings.push(args.join(' ')));
  const root = tree();
  const tabs = root.children.find(node => node.route === '(tabs)');
  assert.equal(getLayoutAnchor(tabs), '(explore)');
  assert.equal(getLayoutAnchor(tabs.children.find(node => node.route === '(explore)')), 'index');
  assert.equal(getLayoutAnchor(tabs.children.find(node => node.route === '(saved)')), 'saved');
  assert.equal(tabLayout.default().props.backBehavior, 'initialRoute');
  assert.deepEqual(warnings, []);
});

for (const [group, back] of [['(explore)', 'index'], ['(saved)', 'saved']]) {
  test(`cold detail navigation in ${group} seeds its own Back target and preserves station parameters`, () => {
    const root = tree();
    const tabs = root.children.find(node => node.route === '(tabs)');
    const layout = tabs.children.find(node => node.route === group);
    const state = createSeededNavigationState({ routes: [{ name: 'station/[id]', params: { id: 'fixture-station', mode: 'docks' } }] }, layout, 'fixture');
    assert.deepEqual(state.routes.map(route => route.name), [back, 'station/[id]']);
    assert.equal(state.index, 1);
    assert.equal(state.routes[1].params.id, 'fixture-station');
    assert.equal(state.routes[1].params.mode, 'docks');
  });
}

test('auth callback remains outside tab anchors; anchoring does not insert protected tabs beneath it', () => {
  const state = createSeededNavigationState({ routes: [{ name: 'auth/callback' }] }, tree(), 'fixture');
  assert.deepEqual(state.routes.map(route => route.name), ['auth/callback']);
});
