const { mocks } = require('./register.cjs');
require('./favourites-ui-adapter.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const native = require('react-native-web');
let slots = [], cursor = 0, pending = false;
// Render/identity adapter, not native scrolling. Reuses hook state across view
// switches and checks that React receives the same keyed list subtree.
mocks.set('react', { ...React, useState(initial) {
  const index = cursor++;
  if (!(index in slots)) slots[index] = typeof initial === 'function' ? initial() : initial;
  return [slots[index], value => { slots[index] = value; pending = true; }];
} });
mocks.set('react-native-safe-area-context', { SafeAreaView: native.View });
const { ExploreScreen, StationList } = require('../src/components/ExploreScreen.tsx');
const { initialExploreState, ANTWERP_REGION, exploreReducer } = require('../src/utils/explore.ts');
const props = { feed: { data: null, error: null, isFetching: true, retryAt: 0, now: 0, refresh() {} },
  state: initialExploreState, stations: [], selected: null, dispatch() {}, onOpen() {}, onSelect() {},
  region: ANTWERP_REGION, onRegionChange() {}, height: 667 };
function render(state) {
  let tree;
  do { pending = false; cursor = 0; tree = ExploreScreen({ ...props, state }); } while (pending);
  return tree.props.children[1].props.children;
}
test('List survives a Map round trip at the same reconciliation position and is inaccessible while hidden', () => {
  slots = [];
  assert.equal(render(initialExploreState)[0], false, 'cold Map does not mount a hidden list');
  const state = { ...initialExploreState, view: 'list', mode: 'docks', query: 'Centraal', filter: 'available', selectedId: 'station-a' };
  const [list, noMap] = render(state);
  assert.equal(list.props.children.type, StationList);
  assert.equal(noMap, false);
  const mapState = exploreReducer(state, { type: 'view', value: 'map' });
  const [hidden, map] = render(mapState);
  assert.equal(hidden.type, list.type);
  assert.equal(hidden.key, list.key);
  assert.equal(hidden.props.children.type, list.props.children.type);
  assert.equal(hidden.props.pointerEvents, 'none');
  assert.equal(hidden.props.accessibilityElementsHidden, true);
  assert.equal(hidden.props.importantForAccessibility, 'no-hide-descendants');
  assert.equal(hidden.props.enabled, false);
  const style = native.StyleSheet.flatten(hidden.props.style);
  assert.equal(style.position, 'absolute');
  assert.equal(style.opacity, 0);
  assert.notEqual(style.display, 'none', 'do not collapse native viewport to zero');
  assert.equal(map.props.testID, 'explore-map-viewport');
  const [returned] = render(exploreReducer(mapState, { type: 'view', value: 'list' }));
  assert.equal(returned.type, list.type);
  assert.equal(returned.key, list.key);
  assert.equal(returned.props.pointerEvents, 'auto');
  assert.equal(returned.props.accessibilityElementsHidden, false);
  assert.deepEqual(returned.props.children.props.state, state);
});

test('a fresh Explore instance starts with no retained list or previous account UI state', () => {
  slots = [];
  const [list, map] = render(initialExploreState);
  assert.equal(list, false);
  assert.equal(map.props.testID, 'explore-map-viewport');
});
