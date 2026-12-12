# RIDE — Lesson 08 pre-review QA

Audit date: **3 December 2026**. Baseline: `d525bd4` on `main`, clean working tree at entry.

This is a **source, automated state-rendering and bundle audit**, not a physical-device usability test. No tester session, native visual inspection, live login/provider flow, hosted SQL or two-account remote attack test was performed. No user feedback has been invented. The blank observation template and week 9/week 10 Must / Should / Could plans are in [PLAN.md](../PLAN.md).

**Subsequent dependency maintenance, 3 December 2026:** the seven recommendations below have now been applied within SDK 58. All 104 tests, TypeScript, Expo dependency check and both native exports pass. A critical Windows tooling advisory was also resolved; three moderate fingerprint/minimatch entries remain. See [the current dependency audit](SDK58_DEPENDENCY_AUDIT.md). The versions and failed dependency-check result below describe this earlier QA snapshot.

## 1. Verified fixes

Seven new regression/audit tests are in [review-qa.test.cjs](../tests/review-qa.test.cjs). Four regression cases failed before the functional fixes; the pressed-contrast test also failed before the opacity correction. All now pass.

| ID | Reproduction / impact | Verified correction |
| --- | --- | --- |
| F1 | Refresh a response fetched over 60 seconds ago, or a newly fetched response with old/unknown source timestamps. Loading status hid its cached warning and rendered “Latest fetch”. | Retained-data freshness is evaluated independently of the pending request. “Updating” and “Cached results” now coexist; genuinely recent retained data is not falsely labelled old. |
| F2 | Use a station source timestamp, or retained fetch timestamp after a clock change, more than one minute ahead of the device. It was marked fresh/lime. | A neutral “Time ahead of device clock” state replaces the fresh claim. The one-minute tolerance matches the existing age-label behaviour. |
| F3 | Receive/filter to valid station IDs/counts with no usable coordinates. Map mounted with no selectable station pins. | Existing List recovery is directly available with a “No map locations” explanation. The action changes only the view, preserving mode/query/filter. Partially located results still render the native map and preview. |
| F4 | Map is loading, empty, has no matches, or fails its first fetch. CityBikes credit was absent; the error directed users to retry “above”, while Map placed retry below. | All these states retain attribution and their refresh/clear recovery. Error wording no longer depends on action placement. |
| F5 | Press an unselected tab or compact station/Saved refresh control. Blended secondary text contrast fell to 4.29:1 / 3.83:1. | Opacity adjusted to 0.7, giving approximately 4.78:1 against carbon. Palette, controls, touch sizes and layout are unchanged. |

No changes to authentication, session storage, favourites requests/ownership, SQL, CityBikes request frequency, sorting, clustering, routes or distribution settings. No dependencies added.

## 2. Screen and state audit

“Covered” below means inspected source and existing/new automated fixtures or action wiring, **not** iOS gesture/VoiceOver verification. Empty is N/A for screens that do not display a collection.

| Screen / surface | Loading and empty | Error / offline / retry | Evidence and remaining limit |
| --- | --- | --- | --- |
| Root/session restoration | Branded spinner; no protected screens before restoration. Signed-out is the expected empty-session state. | Restore failure blocks private screens and offers Try again. Missing configuration explains environment setup/restart; a network retry cannot fix it. | Auth lifecycle/guard/storage tests pass, including late restore and cleanup. Native Keychain/reopen and long stalled-network duration need a device check. |
| Log In | Busy spinner, locked fields/actions; empty/invalid input validated. | Curated credential/unconfirmed-email/rate-limit/network errors; retry submit and confirmation guidance. Google disabled with explanation in Expo Go. | Auth actions/forms/OAuth tests pass. No password-reset feature exists; do not promise one. |
| Sign Up | Same keyboard-aware busy form; minimum password guidance. | Confirmation guidance when no session is returned; safe validation/provider/network failure; resubmit. | Redirect/S256/session tests pass. Delivery, hosted landing page and dashboard policy are not verified here. |
| Confirm email | Static guidance; loading/collection-empty N/A. | Spam, expired/missing-link guidance plus Log In/Sign Up actions. | Render/navigation fixtures pass. It does not poll email verification or provide a dedicated resend action. |
| Auth callback | Spinner during exchange; absent/malformed input has recovery text. | Expired/used/wrong-installation/provider errors are sanitized; return to login or the existing session. Duplicate/conflicting callbacks guarded. | Callback processor/inbox/native-intent tests pass. Real cold/warm callback routing remains untested. |
| Explore — Map | Native map loading; no stations/no matches/no coordinates have explicit states. | Cached response survives fetch failure; chip opens retry/details. Map startup delay suggests List; native tile download failure is not conclusively detected by onMapReady. | Map/clustering/layout fixtures pass. Recovery/attribution fixes above pass. Actual tiles, map controls and selection hit areas need a phone. |
| Explore — List/search | Initial loading, successful empty and no-match states; clear-search/filter recovery. | Cached rows and error remain; retry cooldown, manual refresh and pull-to-refresh wired. | Parser/store/sorting/search/filter/list tests pass; zero/unknown/closed remain distinct. Keyboard gestures need device verification. |
| Selected station preview | Current filtered station only; removed/filtered selection clears. | Missing counts are explicit; bookmark busy/error/retry and directions unavailable/open failure are supported. | Preview/selection/favourites tests pass. Long names, scroll gestures and delayed external-map failure after selecting another pin need manual checks. |
| Station detail — Explore and Saved | Resolves ID from shared cache; loading/not-found states; unknown counts/address/time explicit. | Existing station retained offline with data warning; retry/pull-to-refresh; directions missing/open failure; Save/Unsave errors. | Both origin wrappers inspected; detail/Back fallback tests pass. Native back/swipe and deep links are not exercised by mocked Router tests. |
| Saved | Distinct not-loaded, loading, confirmed empty and missing-station states. Confirmed empty offers Explore. | Private cached IDs retained only for current user; refresh error shown; failed writes keep confirmed state; no offline write queue. Pull refresh updates both favourites and station data. | UI/store/API tests plus actual migration in isolated Postgres pass. Hosted persistence/RLS and rapid real account switching remain unverified. |
| Account | Displays restored account; collection-empty N/A; busy/disabled sign-out. | Sign-out errors shown and repeat action available; navigation guard removes private history on sign-out. | Source and underlying sign-out/lifecycle tests inspected. No new mounted native interaction test for this screen. |
| Station data modal | Displays request/source age/loading status; skipped records and unmapped count explained. | Refresh/cooldown/retry, cached warning, CityBikes link with open-failure alert, Back to map. | Status/refresh fixtures pass. Native modal focus return/dismissal needs testing. |
| Cluster member modal | Current matching IDs; explicit empty message if members disappear. | Back to map; selected member opens preview. Availability comes from the same cache. | Cluster/member selection code inspected and cluster-action tests pass. No independent refresh/error panel inside this chooser; return to Map for data status/retry. |
| Web Map fallback | Explains native map availability; List remains available. | Uses the same station state/recovery; no fake cartography. | Web is a preview, not evidence of native maps or native session persistence. |

## 3. Remaining findings — separate from verified fixes

These are **source/check findings or UX hypotheses**, not fabricated tester observations.

| Priority | Finding | Implication / next action |
| --- | --- | --- |
| Must | Online Expo dependency check exits 1 with seven recommendations (table below). | Compatibility is not currently an all-green check. Review a coordinated SDK 58 update and repeat regression/bundle/device checks before the review build. No package changes made during this audit. |
| Must | Hosted database/provider/redirect setup and real account A/B isolation have no new evidence from this run. | Verify existing [database instructions](FAVOURITES_SETUP.md) and [auth instructions](AUTH_SETUP.md) before relying on Saved/Google in a demo. This does not assert that the owner has not configured them. |
| Must | Ten-second find-a-bike success, native usability and accessibility are not measured. | Time a real, unassisted task from a restored signed-in session. Measure first-time signup/login separately. |
| Should | Search and Available filtering are in List; Map defaults to All and has no visible search field. | Test whether a new rider discovers these controls quickly. Do not redesign based only on this hypothesis. |
| Should | List sorts by availability, not walking distance; RIDE has no GPS permission or locate-me. | A high-count station may be far away. Observe map orientation/directions use; do not claim “nearest” or add location features in QA. |
| Should | Persistent tabs keep CityBikes data in memory; no automatic foreground/focus refresh is scheduled by useStations after mounting. | Data can remain old until manual refresh or another screen mounts. Labels warn accurately; measure whether testers notice and refresh. No polling added. |
| Should | Saved defaults to bike emphasis unless its own route has a docks parameter; Explore mode is not automatically shared with that tab. | Both counts remain visible, but dock users may find emphasis inconsistent. Record observations before changing mode ownership. |
| Should | Account/signup is required before public station exploration. | First-time onboarding cannot meet the signed-in 10-second task. This is authorized product scope, not an access-control bug; no guest mode added. |
| Should | UI/auth functions do not impose an app-owned timeout on session restoration/password/callback exchange. | A fetch that does not settle can leave a busy state longer than desired. Native network/SDK timing was not reproduced; test stalled/poor connectivity before changing sensitive session flows. |
| Could | Source freshness is conservatively network-wide: one old/unknown timestamp makes the aggregate indicator cautious. | A selected fresh station can coexist with an “Older source data” badge. Its individual timestamp remains visible. Test understanding; no freshness redesign. |

### Dependency check — 3 December 2026

| Package | Installed | Expo recommendation |
| --- | --- | --- |
| @expo/ui | 58.0.29 | ~58.1.0 |
| expo | 58.0.26 | ~58.1.1 |
| expo-crypto | 58.0.8 | ~58.0.9 |
| expo-glass-effect | 58.0.5 | ~58.0.6 |
| expo-image | 58.0.18 | ~58.0.19 |
| expo-router | 58.0.32 | ~58.0.34 |
| expo-splash-screen | 58.0.14 | ~58.0.15 |

A recommendation is not proof of a reproduced runtime failure. No lockfile changes or forced upgrades/downgrades. The successful exports below do not waive this warning.

## 4. Accessibility and presentation checks

- **Contrast, calculated from current tokens:** warm white 17.33:1 on carbon / 14.61:1 on forest; muted text 8.58 / 7.23; lime 16.20 / 13.65. Primary dark-on-lime text is 16.20:1. Amber/neutral status dots exceed 7.9:1 on forest. Pressed unselected tabs/refresh labels now reach approximately 4.78:1. Tests use the [W3C contrast calculation and normal-text 4.5:1 criterion](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). This is not a full WCAG compliance claim or a measurement of map-provider imagery.
- **Touch targets:** source declares at least 44pt for app buttons, tabs, bookmarks, preview close, clear search, refresh, technical disclosure and attribution. Cluster badges are at least 44pt. Native pin target geometry is provider-owned and not measured by the adapter tests.
- **Text:** native scaling remains enabled; names/labels can wrap, no single-line truncation is imposed. The deliberate 13–14pt tab/status metadata needs real readability checks, particularly outdoors. Maximum Dynamic Type can consume much of the fixed Explore header or wrap large counts; not visually verified.
- **Safe areas:** tab bar owns bottom padding; tab screens use top/left/right edges. Auth and full-screen modals own all edges. Lists/details scroll above the bar. The app config locks orientation to portrait; do not treat landscape as a supported test requirement.
- **Keyboard:** auth is keyboard-aware; Explore List has iOS keyboard avoidance and drag dismissal. Tabs hide while typing. Actual keyboard/inset combinations need testing.
- **VoiceOver:** controls declare labels/roles/selection; bookmark busy/selected state and errors, technical disclosure and status descriptions exist. Modal initial focus/return, announcement timing, native markers and count-label grouping remain unverified.
- **Gestures:** the map has no outer ScrollView; only its bounded preview scrolls over it. Test preview scrolling versus map pan and home-indicator clearance on a small iPhone.
- **Attribution:** present in List, detail, Saved and the map data panel, now also in empty/loading/error/all-unmapped Map. Native map-provider attribution position requires device inspection.

## 5. Validation and boundaries

| Check | Result |
| --- | --- |
| Baseline npm test | 97 passed |
| New targeted QA suite | 7 passed; before-fix failures recorded in ignored .expo logs |
| Final npm test | **104 passed, 0 failed** |
| npx tsc --noEmit | **Passed** |
| npx expo install --check | **Warning/failure: seven recommended updates; exit 1** |
| iOS + Android export | **Passed**, .expo/lesson08-export |
| git diff --check | **Passed** |
| Physical phone / live provider / hosted RLS | **Not run** |

Existing tests cover secure-storage corruption/serialization, stale auth events, PKCE parsing/deduplication/cancellation, favourites ownership and request cancellation, Postgres grants/RLS/duplicates, CityBikes parsing/zero counts/HTTP/timeouts/cooldowns, selection/clustering and rendered UI states. Native modules/navigation are adapted or mocked. The local Postgres test uses fixture users and auth.uid; it is not a hosted security certification.

[Supabase changelog](https://supabase.com/changelog.md) and [React Native auth guide](https://supabase.com/docs/guides/auth/quickstarts/react-native) were consulted for the review. No auth API/schema changes were needed for the reproduced fixes. The [SDK 58 Maps documentation](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/) still lists Expo Go support; native OAuth remains subject to the existing development-build instructions.

## 6. Phone review procedure and evidence

Run `npx expo start --clear` for the existing email-authenticated Expo Go workflow. For Google/native scheme callbacks, use an already configured RIDE development build and [AUTH_SETUP.md](AUTH_SETUP.md); no build/distribution setup was executed here.

1. With an already signed-in, online session, ask a tester to find a station with a bike and open directions. Do not tell them where search/filter lives. Record completion, time, pauses and wrong turns in PLAN.md.
2. Repeat in Dock mode; select from Map/List and Saved, return via Back/tabs, and confirm the same station/counts and retained Explore search/camera.
3. Save/unsave; restart online; sign out and switch accounts while a request is pending. Record actual A/B isolation/persistence, not just expected behaviour.
4. Load data, wait over one minute, turn on airplane mode and refresh. Cached warning must remain during refresh and failure. Reconnect and retry after cooldown. Separately test a cold offline launch.
5. Check small-screen portrait, largest text, keyboard, VoiceOver, modal focus, bookmark/error announcements, map/preview gestures, target sizes and attribution clearance.
6. Rehearse confirmation and Google success/cancel/error only with configured dashboard settings and the correct build. Record unsupported/unconfigured steps as not tested.

Missing-coordinate, empty API and future-clock scenarios are deterministic automated fixtures; do not alter the production service or device clock merely to manufacture them. A real time-to-bike result remains blank until measured.

## 7. Exact changed files

- Code: `src/utils/data-status.ts`, `src/components/DataStatus.tsx`, `src/components/ExploreScreen.tsx`, `src/components/RideTabBar.tsx`, `src/components/SavedScreen.tsx`.
- Tests: new `tests/review-qa.test.cjs`.
- Documentation: `PLAN.md`, `USERFLOW.md`, `CHECKLIST.md`, `README.md`, new `docs/LESSON08_QA.md`.
- No dependency, auth, SQL, configuration, commit or push changes.

Suggested commit after review: `fix: address pre-review state and contrast regressions`.
