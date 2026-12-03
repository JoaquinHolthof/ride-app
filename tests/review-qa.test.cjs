const { mocks } = require('./register.cjs');
require('./favourites-ui-adapter.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const native = require('react-native-web');
let buttons = [];
mocks.set('react-native', { ...native, Pressable: props => {
  buttons.push(props); return React.createElement(native.Pressable, props);
} });
mocks.set('react-native-safe-area-context', { SafeAreaView: native.View });
mocks.set('./StationMap', { StationMap: () => React.createElement('ride-map') });
const { DataStatus } = require('../src/components/DataStatus.tsx');
const { ExploreScreen } = require('../src/components/ExploreScreen.tsx');
const { dataStatus } = require('../src/utils/data-status.ts');
const { Colors } = require('../src/constants/theme.ts');
const { initialExploreState, ANTWERP_REGION } = require('../src/utils/explore.ts');
const now = Date.parse('2026-12-03T12:00:00Z');
const station = { id: 'a', name: 'QA station', latitude: 51.21, longitude: 4.41,
  free_bikes: 3, empty_slots: 0, timestamp: new Date(now).toISOString(), address: null, closed: false };
const feed = { data: { stations: [station], fetchedAt: now, skippedStations: 0 }, isFetching: false,
  error: null, retryAt: 0, now, refresh: async () => {} };
const renderStatus = value => renderToStaticMarkup(React.createElement(DataStatus, { ...value, compact: true }));
const screenProps = { feed, state: initialExploreState, stations: [station], selected: null, dispatch() {},
  onOpen() {}, onSelect() {}, region: ANTWERP_REGION, onRegionChange() {}, height: 667 };
const renderExplore = patch => { buttons = []; return renderToStaticMarkup(React.createElement(ExploreScreen, { ...screenProps, ...patch })); };

test('QA: retained old, unknown-source and clock-skew data stays labelled cached while refreshing', () => {
  for (const data of [
    { ...feed.data, fetchedAt: now - 61_000 },
    { ...feed.data, stations: [{ ...station, timestamp: new Date(now - 301_000).toISOString() }] },
    { ...feed.data, stations: [{ ...station, timestamp: null }] },
    { ...feed.data, fetchedAt: now + 61_000 },
  ]) {
    const html = renderStatus({ ...feed, data, isFetching: true });
    assert.match(html, /Updating/);
    assert.match(html, /Cached results/);
    assert.doesNotMatch(html, /Latest fetch/);
  }
  assert.doesNotMatch(renderStatus({ ...feed, isFetching: true }), /Cached results/);
});

test('QA: future source or fetch timestamps never claim fresh data', () => {
  for (const data of [
    { ...feed.data, stations: [{ ...station, timestamp: new Date(now + 61_000).toISOString() }] },
    { ...feed.data, fetchedAt: now + 61_000 },
  ]) {
    const status = dataStatus({ ...feed, data });
    assert.equal(status.kind, 'cached');
    assert.match(status.label, /clock/i);
    assert.notEqual(status.color, Colors.accent);
  }
  // Match ageLabel's one-minute tolerance; small clock differences do not warn.
  assert.equal(dataStatus({ ...feed, data: { ...feed.data, stations: [{ ...station, timestamp: new Date(now + 60_000).toISOString() }] } }).kind, 'fresh');
});

test('QA: all-unmapped results offer List recovery with the same mode/search and attribution', () => {
  const unmapped = { ...station, latitude: null };
  let action;
  const html = renderExplore({ stations: [unmapped], feed: { ...feed, data: { ...feed.data, stations: [unmapped] } },
    state: { ...initialExploreState, mode: 'docks', query: 'QA', filter: 'zero' }, dispatch: value => { action = value; } });
  assert.match(html, /No map locations/);
  assert.match(html, /CityBikes/);
  assert.doesNotMatch(html, /ride-map/);
  const recover = buttons.find(button => button.children?.props?.children === 'Show stations in List');
  assert.ok(recover); recover.onPress();
  assert.deepEqual(action, { type: 'view', value: 'list' });
});

test('QA: map first-load, empty, no-match and failed states retain attribution and recovery', () => {
  for (const [patch, expected] of [
    [{ feed: { ...feed, data: null, isFetching: true } }, /Loading Velo Antwerpen stations/],
    [{ feed: { ...feed, data: { ...feed.data, stations: [] } } }, /No stations to show/],
    [{ state: { ...initialExploreState, query: 'none' } }, /Clear search &amp; filter/],
    [{ feed: { ...feed, data: null, error: 'Offline', retryAt: now + 15_000 } }, /Refresh in 15s/],
  ]) {
    const html = renderExplore({ stations: [], ...patch });
    assert.match(html, expected);
    assert.match(html, /Station data by CityBikes/);
    assert.doesNotMatch(html, /Try again above/);
  }
});

test('QA: partial coordinates retain the real map and station preview', () => {
  const html = renderExplore({ stations: [station, { ...station, id: 'b', latitude: null }], selected: station });
  assert.match(html, /ride-map/);
  assert.match(html, /QA station/);
  assert.match(html, /Station details/);
  assert.doesNotMatch(html, /No map locations/);
});

function luminance(hex) {
  const c = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255)
    .map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
}
function contrast(a, b) { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
test('QA: normal text tokens pass 4.5:1 and status icons pass 3:1 on both app surfaces', () => {
  for (const bg of [Colors.background, Colors.surface]) {
    for (const fg of [Colors.text, Colors.textSecondary, Colors.accent]) assert.ok(contrast(fg, bg) >= 4.5, fg + ' on ' + bg);
    for (const fg of [Colors.statusNeutral, Colors.warning]) assert.ok(contrast(fg, bg) >= 3);
  }
  assert.ok(contrast(Colors.onAccent, Colors.accent) >= 4.5);
  assert.ok(contrast(Colors.onAccent, Colors.text) >= 4.5);
});

test('QA: pressed tab and refresh labels retain 4.5:1 text contrast', () => {
  const { RideTabBar } = require('../src/components/RideTabBar.tsx');
  const { SavedScreen } = require('../src/components/SavedScreen.tsx');
  const routes = [{ key: 'explore', name: '(explore)' }, { key: 'saved', name: '(saved)' }];
  const tabProps = { state: { routes, index: 0 },
    descriptors: { explore: { options: { title: 'Explore' } }, saved: { options: { title: 'Saved' } } },
    insets: { bottom: 34, left: 0, right: 0, top: 0 }, navigateToTab() {}, emitter: { emit: () => ({}) } };
  buttons = [];
  renderToStaticMarkup(React.createElement(React.Fragment, null,
    React.createElement(RideTabBar, tabProps),
    React.createElement(DataStatus, { ...feed, compact: true }),
    React.createElement(SavedScreen, { feed, mode: 'bikes', onExplore() {}, onOpen() {},
      favourites: { ids: [], userId: 'fixture', isFetching: false, pendingId: null, error: null, refresh: async () => {} } })));
  const rgb = hex => hex.slice(1).match(/../g).map(v => parseInt(v, 16));
  for (const label of ['Saved', 'Refresh station data', 'Refresh saved stations']) {
    const button = buttons.find(value => value.accessibilityLabel === label);
    assert.ok(button, label);
    const opacity = native.StyleSheet.flatten(button.style({ pressed: true })).opacity ?? 1;
    const bg = rgb(Colors.background);
    const blended = '#' + rgb(Colors.textSecondary).map((v, i) => Math.round(v * opacity + bg[i] * (1 - opacity)).toString(16).padStart(2, '0')).join('');
    assert.ok(contrast(blended, Colors.background) >= 4.5, label + ': ' + contrast(blended, Colors.background).toFixed(2));
  }
});
