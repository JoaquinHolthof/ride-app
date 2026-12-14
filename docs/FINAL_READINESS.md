# RIDE — Lessons 09 & 10 Final Readiness

Audit date: **12 December 2026** (Europe/Brussels). Feature freeze. Reviewed `AGENTS.md`, `PLAN.md`, `MOODBOARD.md`, `USERFLOW.md`, `CHECKLIST.md`, `README.md`, `LESSON08_QA.md`, implementation, assets, migration and tests. The Lesson 09/10 slide decks themselves were not supplied or found in the repository: this maps the user's ten requested requirements, not an independently verified course rubric.

## Native branding integration — current, 14 December 2026

Configured common/iOS `assets/branding/icon.png` and `expo-splash-screen` with `assets/branding/splash-logo.png`, width 200, contain and carbon `#101512`. The owner approved preparing the icon mechanically from the supplied transparent logo and using that unchanged logo for the splash. Icon: opaque RGB PNG, 1024 × 1024, original mark resized proportionally to 768 × 549 and centered with padding. Splash: byte-identical 3223 × 2303 RGBA original. Both original files, including the unused portrait composition, were preserved and hash-checked. See [full asset inventory, preparation details and iPhone instructions](../assets/branding/README.md).

All active PNG references exist and decode; config comparison confirms only common/iOS icon references and splash image/width/resizeMode changed. SDK 58 config introspection, TypeScript, Expo dependency check, lint, **127 tests**, and both Hermes bundle exports pass (`.expo/branding-export`). No packages, auth/navigation, schemes, remote settings, commits, pushes or uploads changed.

**Remaining:** Android adaptive/monochrome/background and web favicon are still placeholders. No native binary was built and no iPhone verification was performed. Expo Go/development clients do not establish final splash behaviour. EAS/signing and an owner-chosen iOS bundle identifier still need configuring for a preview/release build.

| Physical branding evidence | Result |
| --- | --- |
| Device / iOS version / build identifier / date | Pending |
| Home-screen icon screenshot | Pending |
| Cold-launch splash screenshot or recording | Pending |
| Signed-in/out launch and existing callback smoke test | Pending |

## Final branding and release polish — historical, 12 December 2026

**127 tests, lint, TypeScript, Expo dependency check, dependency-tree validation and both native exports pass.** The seven outstanding package recommendations are resolved within SDK 58. The confirmed List → Map → List remount defect is corrected. Original branding artwork, physical-device verification, hosted database proof and presentation evidence remain outstanding. No product features, Supabase settings, auth architecture, forced upgrades, commits or pushes were introduced.

### Branding configuration and asset handoff

Read [the original-artwork handoff](../assets/branding/README.md) for precise file paths, sizes, formats, adaptive safe areas and a partial config merge example. `assets/branding/` contains instructions only; no original launcher/splash artwork was supplied or found. The moodboard remains a reference, not a finished icon. Active config was left valid and unchanged rather than pointing to absent files.

- Confirmed `RIDE`, `ride-app`, version `1.0.0`, scheme `rideapp`, portrait, dark and carbon `#101512`; installed config resolves to SDK `58.0.0`.
- All active paths and both iOS Icon Composer layer references exist. Existing PNG dimensions: common icon **1024×1024**, Android foreground/background **512×512**, Android monochrome **432×432**, favicon **48×48**. They remain Expo placeholders. Moodboard: **1055×1491**, not a launcher image.
- `ios.icon` still overrides the common icon with the Expo `.icon` package. Android `backgroundImage` overrides its carbon colour with the starter grid. Splash has only carbon background and no original logo image. These remain release blockers.
- Concrete delivery choices: opaque **1024×1024 PNG** common/iOS icon; transparent **432×432 PNG** adaptive foreground/monochrome with the central **264px** safe region; optional matching background; **1024×1024 transparent PNG** splash; **48×48 PNG** favicon. The handoff distinguishes platform requirements from recommended/chosen source resolutions: not every asset has a mandatory SDK pixel size.
- Planned paths are `assets/branding/icon.png`, `android-foreground.png`, `android-monochrome.png`, optional `android-background.png`, `splash.png`, `favicon.png`. No empty image files or generated artwork were created. Configuration of originals is pending their actual delivery and inspection.
- When configuring them, replace the iOS override as well as `expo.icon`; remove the old adaptive `backgroundImage` if using solid carbon. Native branding must be validated in a rebuilt preview/release app; Expo Go does not establish final splash appearance. [SDK 58 configuration](https://docs.expo.dev/versions/v58.0.0/config/app/), [Expo splash](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/).

### Seven dependency recommendations: compared before installation

The live pre-change Expo check repeated the seven warnings. Installed versions and package ranges were captured before mutation; the following coordinated set was installed through `npx expo install`, without `--force`, `npm audit fix` or a change of SDK major. Supabase remains **2.119.2**, Maps **1.29.11**, React **19.3.0**.

| Package | Before | Recommended range | Resolved after | Review / risk |
| --- | --- | --- | --- | --- |
| `expo` | 58.1.1 | ~58.1.3 | **58.1.3** | Metro/tooling patches and Screens alignment; [changelog](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo/CHANGELOG.md). |
| `@expo/ui` | 58.1.0 | ~58.1.2 | **58.1.2** | Host/layout and platform component updates; no new component adopted by RIDE. Published package CHANGELOG includes 58.1.2; the browsed upstream page initially ended at 58.1.1. [Upstream changelog](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo-ui/CHANGELOG.md). |
| `expo-router` | 58.0.34 | ~58.1.0 | **58.1.0** | Guard removal timing, tab/navigation and URL safety fixes; protected/deep-link tests pass. Blocked navigation to mounted protected routes now does nothing instead of opening the anchor. Device Back/sign-out/callback retest remains required. [Changelog](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo-router/CHANGELOG.md). |
| `expo-secure-store` | 58.0.3 | ~58.0.4 | **58.0.4** | Internal iOS keychain-service subclass support for Expo Go project isolation. App adapter unchanged; actual session persistence needs retest. [Changelog](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo-secure-store/CHANGELOG.md). |
| `expo-status-bar` | 58.0.5 | ~58.0.6 | **58.0.6** | Web implementation resolution fix. Existing light status-bar component/config preserved. [Changelog](https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo-status-bar/CHANGELOG.md). |
| `react-native` | 0.88.1 | 0.88.2 | **0.88.2** | Patch fixes include responder release and runtime/rendering issues; native gestures still require a device. [Release notes](https://github.com/react/react-native/releases/tag/v0.88.2). |
| `react-native-screens` | 4.30.1 | ~4.31.0 | **4.31.0** | Minimum RN 0.86 is satisfied by 0.88.2; native transition/recycling fixes and SPM changes. No new Screens feature enabled. [Release notes](https://github.com/software-mansion/react-native-screens/releases/tag/4.31.0). |

Official SDK 58 [Screens](https://docs.expo.dev/versions/v58.0.0/sdk/screens/) and [SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/) docs confirm Expo Go support. Use a current SDK 58-compatible Expo Go; existing custom clients need rebuilding after native dependency changes. No native build was performed. Expo CLI automatically added an optional `expo-status-bar` config-plugin entry; that unsolicited entry was removed, leaving `app.json` unchanged. The existing runtime status bar is retained.

Install command:

```powershell
npx expo install expo@~58.1.3 @expo/ui@~58.1.2 expo-router@~58.1.0 expo-secure-store@~58.0.4 expo-status-bar@~58.0.6 react-native@0.88.2 react-native-screens@~4.31.0
```

### Confirmed Map/List defect and correction

Before: `ExploreScreen` conditionally destroyed `StationList` whenever Map was selected. Mode/query/filter/camera survived in parent state, but the native list and its scroll position did not.

After: once first visited, the same keyed FlatList subtree remains mounted in the same viewport. Map hides it with opacity and absolute bounds rather than shrinking it to zero. Hidden list pointer input, keyboard avoidance and accessibility descendants are disabled. Cold Map entry still does not mount List. Map remains outside scrolling content; no extra fetch hook, disk persistence or navigation route was added. Existing filtering, selection, counts, refresh and filtered-camera fit behaviour are preserved.

Two adapter regressions verify retained element identity/position through the round trip, hidden interaction/accessibility flags, retained mode/search/filter/selection and a fresh Explore instance after unmount. They **do not simulate native scrolling**. Device acceptance must confirm the same visible station/offset after Map/List, detail Back and Saved/Account tab changes, including larger text, keyboard and data refresh. Camera refitting for active filters remains intentional; no separate confirmed regression was found there.

### Current validation and remaining work

| Check | Release-polish result |
| --- | --- |
| `npm run lint` | **Pass**, no errors/warnings. |
| `npm test` | **127 passed, 0 failed**: all 125 prior tests plus two retention regressions. |
| `npx tsc --noEmit` | **Pass**. |
| `npx expo install --check` | **Pass: dependencies are up to date**. |
| `npm ls --all` | **Pass**. |
| iOS + Android export | **Pass**, `.expo/release-polish-export`; JavaScript/Hermes compilation, not a native install. |
| npm audit | **3 moderate**, 0 high/critical; fingerprint/minimatch entries remain. No forced fix. |
| Resolved config + asset references | **Pass for existing paths**, including Icon Composer layers; final artwork still absent. |
| Physical device, release splash, hosted RLS | **Not run**. |

Local ignored evidence uses `.expo/release-polish-*` logs/exports, with before-package/lock snapshots. Windows line-ending and terminal colour notices are not runtime verification. Original-artwork paths, safe areas and configuration are documented, not applied as imaginary finished branding.

Changed in this follow-up: `src/components/ExploreScreen.tsx`, new `tests/explore-retention.test.cjs`, `package.json`, `package-lock.json`, new `assets/branding/README.md`, `PLAN.md`, `USERFLOW.md`, `README.md`, `CHECKLIST.md`, this report. All earlier staged/unstaged work preserved; no commit/push.

Phone acceptance: `npx expo start --clear`; scroll well down List, select Map then List, compare the visible station/offset; repeat detail Back and Saved/Account switching, search/filter, refresh, long text and keyboard. Pan/select on Map while the list is hidden and ensure VoiceOver/TalkBack cannot reach hidden controls. Retest restored email session, save/unsave, account switch and offline recovery after the native updates. Native Google requires an appropriately rebuilt/configured client. Record actual outcomes before checking device items off.

Remaining release blockers: original artwork/configuration plus native branding verification; current device/auth/Saved smoke tests; hosted persistence/isolation evidence; real user review, slides, backup video and final authorized delivery. Three moderate dependency findings remain. Use the existing presentation/demo/backup checklist below, but **retest the corrected List/Map round trip instead of describing its old reset as current behaviour**. Suggested commit (not executed): `fix: preserve Explore list state and align SDK 58 dependencies`.

## Original readiness audit — before the release-polish follow-up

The sections below retain the original audit evidence and presentation plan. Earlier counts of 125 tests, the seven dependency warnings and the missing List/Map retention describe the **pre-polish snapshot**; the current section above supersedes those three findings. Branding/device/hosted/presentation limits remain open.

## Completed requirements and evidence

| Requested requirement | Verified result | Boundary / remaining work |
| --- | --- | --- |
| 1. User-saved stations in Supabase | `src/favourites/api.ts` reads/inserts/deletes `favourites` using `user_id` + `station_id`; writes are acknowledged before the store changes. Preview/detail/Saved use the same provider. | Code and isolated Postgres tests pass. No authenticated hosted read/write or real restart test performed. |
| 2–3. Name, icon, splash and placeholders | `app.json` inspected; every referenced asset exists. Name is RIDE; asset inventory below identifies all placeholders. | Branding is **not complete**. No artwork invented or native configuration changed. |
| 4. Feedback, freshness, transitions, persistence, scrolling | Pressed/disabled/pending states, timestamps, cached/error text, tab stacks and stable list keys inspected; existing regressions pass. | Native gestures/transition quality unverified; Map/List scroll restoration is missing. |
| 5. Lint | Missing Expo lint tooling installed; two errors and one warning fixed. Final lint has zero errors/warnings. | CLI selected ESLint 9.39.5, which npm marks unsupported; retain the Expo-selected major during this audit and reassess tooling compatibility separately. |
| 6. Safe cleanup | Removed two unused runtime packages and one unused starter image; all 64 source files are reachable from routes including platform variants. | Active placeholder icons and native/framework dependencies retained; see rationale below. |
| 7. Loading/empty/error/offline | All routes and overlays reviewed; automated fixtures verify critical recovery/state paths. | Source/adapter tests do not prove physical offline launch, native tiles or accessibility. |
| 8. README/GitHub/presentation | Added current setup/check commands; attribution/setup guides retained; Git origin/history and environment ignores inspected. | Remote delivery/access and presentation artifacts are unverified/missing. |
| 9. Existing functionality after cleanup | All 123 existing tests still pass; 2 new callback regressions pass. Live CityBikes parser returns 323 valid stations. | No full native end-to-end session on this revision. |
| 10. Tests/TypeScript/Expo/exports | Tests, TypeScript, tree and both native exports pass; compatibility/audit results recorded below. | Expo compatibility exits 1. Exports are not signed native builds. |

### Saved-station storage and ownership

- `src/components/SaveStationButton.tsx` and `src/hooks/use-favourites.ts` route all bookmark actions through the account provider/store/API. There is no local-storage-only save path, AsyncStorage favourites copy or offline write queue.
- `src/favourites/api.ts` validates the current session UUID, returned owner/IDs, acknowledged inserts and duplicate handling. Deletes filter both owner and station. Reads paginate past server row caps. Requests abort/time out; failures preserve confirmed state.
- `FavouritesProvider.tsx` keys private state by authenticated UUID. `store.ts` cancels outstanding work and clears IDs on disposal; stale completions cannot populate another account. Favourites reload on sign-in, foreground, Saved focus and manual refresh.
- `supabase/migrations/20261125162038_create_user_favourites.sql` has the composite key, auth-user foreign key, constraints, enabled/forced RLS and owner-only SELECT/INSERT/DELETE policies. Anonymous/UPDATE privileges are revoked. Local PGlite tests execute the actual SQL with fixture users; this is **not evidence of deployed policies**.
- Native SecureStore stores the authentication session/PKCE verifier, not saved station IDs. Public CityBikes counts remain a separate in-memory cache; neither public counts nor private IDs survive process termination as an offline cache.
- Before presenting remote persistence, use the existing owner-run [FAVOURITES_SETUP.md](FAVOURITES_SETUP.md) procedure and confirmed test accounts. The hosted verification script writes temporary rows; it was **not run** here. No remote SQL/configuration was changed.

### Branding inventory

| Configuration / asset | Current finding | Readiness |
| --- | --- | --- |
| `expo.name`, slug, version, scheme | `RIDE`, `ride-app`, `1.0.0`, `rideapp` | Correct existing identity/routing values. |
| Portrait, dark style, app background | Portrait, dark, carbon `#101512` | Matches current moodboard; native appearance still needs a device. |
| `assets/images/icon.png` | Visually inspected: blue Expo mark/grid, 1024 × 1024. | Placeholder; not RIDE artwork. |
| `ios.icon: ./assets/expo.icon` | Icon Composer JSON references `expo-symbol 2.svg` and `grid.png`, with blue gradient. | Active iOS placeholder, overriding the generic icon on that platform. |
| Android foreground/background/monochrome PNGs | Visually inspected: Expo mark, pale blue construction grid, monochrome Expo mark. | All placeholders. Configured carbon colour does not replace the supplied background artwork. |
| `assets/images/favicon.png` | Visually inspected: Expo mark. | Web-preview placeholder. |
| `expo-splash-screen` plugin | Only `backgroundColor: #101512`; no explicit RIDE `image`. | Background configured, branded splash missing. Native launch must be inspected. |
| `assets/images/splash-icon.png` | Unreferenced white Expo mark; no config/code reference. | Removed safely; ignored recovery copy at `.expo/final-readiness-unused-splash-icon.png`. |
| RIDE moodboard PNG and in-app text branding | Retained supplied visual-reference asset and carbon/forest/lime text identity. | Not a substitute for launcher/splash assets or annotated UI references. |

No referenced branding asset was deleted. Supply approved RIDE icon/adaptive/monochrome/favicon/splash artwork in a subsequent branding correction; verify actual cropping and cold launch in native builds. [Expo SDK 58 SplashScreen documentation](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/) states that Expo Go/development previews do not fully reproduce the standalone splash. A Hermes export cannot validate it.

### Interaction, freshness and navigation audit

| Area | Source/automated evidence | Remaining limitation |
| --- | --- | --- |
| Touch feedback | Pressable styles for actions, tabs, cards, bookmarks, segmented controls, search/filter, refresh, attribution, close and disclosure. Busy/disabled states and 44pt minimum app targets; tabs 56pt high. | Native marker hit areas, outdoor readability, VoiceOver and large text require device checks. No haptic feature is claimed. |
| Data freshness | One-second local clock updates age/cooldown labels without polling. 60-second cache reuse, source-age checks, unknown/future timestamp handling; stale/error indicators are non-green. Cached warnings persist during retries. | No automatic station foreground refresh while a mounted screen remains alive; use manual/pull refresh. “Connection issue” is not a connectivity detector. |
| Transitions | Existing native Stack transitions use framework defaults; JS tab default is `none`. Data/cluster modals explicitly use `animationType="none"`; camera fit/cluster movement is nonanimated. | No new animation added. Smoothness, back swipe and OS reduced-motion behaviour not measured. |
| Tab persistence | Protected tab shell with separate Explore/Saved detail stacks. Tab switch routes by key; no application unmount/reset option. Explore reducer retains view/mode/search/filter/selection; camera now uses render-safe state. | Actual native retention and account-boundary cleanup must be demonstrated. Auth sign-out intentionally removes protected history. |
| Return from detail | Parent list stays in its origin stack; Back/deep-link anchors covered by tests. | Same-instance native list offset is expected to remain, not physically verified. |
| Map/List switching | Search/filter/mode retained. Conditional List unmounts when Map is selected; there is no offset storage/restore. | **Confirmed source-level gap:** List → Map → List starts a new FlatList. Camera is retained generally, but active filters deliberately refit on Map remount. |
| Restart | Secure session restoration and server favourites supported by code/tests. | Explore navigation/search/scroll state is not persisted across process death. Cold offline launch has no durable station/favourite cache. |

### Screen-state matrix

“Verified” here means current source inspection plus relevant existing automated state/adapter coverage. It does not mean each native screen was operated. Collection-empty is not applicable to account or informational screens.

| Screen / surface | Loading / empty | Error / offline / recovery |
| --- | --- | --- |
| Root/session restoration | Branded spinner; protected screens withheld; signed-out routes after restoration. | Missing configuration guidance; bounded restoration failure and Retry. Auth transport has 10-second deadlines, startup 15 seconds. |
| Log In | Busy spinner, locked actions/fields, input validation. | Sanitized credential/confirmation/rate/network errors; resubmit. Google explains development-build requirement in Expo Go. No password-reset feature. |
| Sign Up | Busy/validation states; confirmation guidance without session. | Safe provider/network errors; retry signup. Real mail delivery and redirect hosting not verified. |
| Confirm email | Static guidance; no collection/loading state. | Spam/expired-link advice and Log In/Sign Up actions. No automated verification polling/resend feature. |
| Auth callback | Spinner for current incoming callback; absent link shows recovery. | Sanitized exchange errors, duplicate guards; return to login/current session. New tests reject old callback results and late completions. |
| Explore Map | Native map loading; no stations/matches/coordinates states. | Data panel refresh/retry, retained cached results, List alternative, attribution in fallback. Tile failure after map readiness is not conclusively detected. |
| Explore List/search | Initial loading, successful empty response, no matches and clear-filter recovery. | Cached rows retained on failure; retry/cooldown and pull-to-refresh. Unknown/zero/closed counts stay distinct. |
| Selected preview | Only selected matching station; invalid selection clears. | Missing count/coordinate handling, directions failure, bookmark pending/error/retry. |
| Explore/Saved station detail | Shared route resolves ID; loading and station-not-found states. | Cached station retained with warnings; refresh/retry, Back, directions missing/open failure, bookmark recovery. |
| Saved | Not-loaded/loading/confirmed-empty kept separate; missing station IDs remain removable. | Failed sync retains only current account IDs with warning; failed save keeps confirmed state. Pull refresh updates favourites and station data. |
| Account | Restored account, busy disabled sign-out; no collection-empty state. | Sign-out failure shown with repeat action; auth guard clears private history. Account native interaction not exercised in this audit. |
| Data modal | Request/fetch/source freshness and omitted/unmapped counts. | Retry/cooldown, cached warning, attribution link failure alert, close/back. Native focus return unverified. |
| Cluster chooser | Current member list; empty if members disappear. | Return to Map for data refresh/status; selecting a member opens preview. No separate request/error state in this chooser. |
| Web Map fallback | Explicit native-map availability message; List is usable. | Shared data/retry states. Web preview is not native-map/session evidence; no web export performed in this native-target audit. |

## Cleanup and fixes

1. `npm run lint` initially discovered no configuration and installed `eslint` + `eslint-config-expo` through Expo CLI. Added generated `eslint.config.js`; kept default rules enabled. [Expo lint setup](https://docs.expo.dev/guides/using-eslint/).
2. Explore camera region was read from `ref.current` during render (React compiler lint error). Replaced it with state updated on completed region changes; no pan-driven fetching or navigation changes.
3. Saved focus callback now captures the stable `refresh` function directly, satisfying exhaustive dependencies without depending on the changing whole snapshot (which could retrigger refresh).
4. Callback UI no longer resets state synchronously inside an effect. It associates each completion with the incoming revision and derives the pending state; old results cannot flash for a new link. Processor, PKCE, client and auth lifecycle are unchanged. Two regression tests cover replacement, clearing, late completion and unmount cleanup using an explicit hook adapter.
5. Removed `expo-device` and `expo-image`: no source/config imports and `npm explain` showed root-only usage; installed package manifests revealed no dependent package requirement. npm also removed orphaned `ua-parser-js` 0.7.41. Kept `expo-symbols` used by `RideIcon`. Lockfile comparison against the pre-audit index confirms no existing retained package version changed; additions belong to the newly configured lint tooling.
6. Kept `@expo/ui`, gesture-handler, reanimated/worklets, font, glass-effect, linking, system-ui, web and splash dependencies. Router/Babel/native configuration or testing uses them or integrates optional paths; lack of direct app imports is insufficient reason for broad native dependency removal during feature freeze.
7. Removed only unreferenced `splash-icon.png`; retained moodboard and active placeholders. Import-graph inspection found **64/64 source files reachable**, including native/web alternatives and routes. No unused starter screen/component was found.
8. Broadened `.gitignore` to ignore `.env` and `.env.*` except `.env.example`. Only the placeholder example is tracked. A targeted scan found no private-key/secret-key/GitHub-token pattern matches in tracked text; it is not an exhaustive secret/history audit.

### Files changed in this audit

- Planning/reporting: `PLAN.md`, `USERFLOW.md`, `CHECKLIST.md`, `README.md`, new `docs/FINAL_READINESS.md`.
- Tooling/cleanup: `.gitignore`, new `eslint.config.js`, `package.json`, `package-lock.json`; removed `assets/images/splash-icon.png`.
- Lint fixes: `src/app/(tabs)/(explore)/index.tsx`, `src/app/(tabs)/(saved)/saved.tsx`, `src/app/auth/callback.tsx`.
- Regression coverage: new `tests/callback-screen.test.cjs`.

Pre-existing staged runtime-warning/SDK-maintenance changes were preserved. This list describes this audit, not the complete Git diff from HEAD. `app.json`, Supabase SQL/configuration, auth processor/client/lifecycle and major UI structure were not changed by this audit.

## Validation results

Windows workstation: Node 24.15.0 / npm 12.2.1, Expo package 58.1.1 / SDK 58, branch `main`, starting HEAD `bc36587`. Runtime checks used the installed checkout; a clean `npm ci` and native install were not repeated.

| Command/check | Result on 2026-12-12 |
| --- | --- |
| `npm run lint` | **Pass**, 0 errors / 0 warnings after fixes. |
| `npm test` | **125 passed, 0 failed**, including local SQL/RLS; 123 prior tests retained. |
| `npx tsc --noEmit` | **Pass**. |
| `npm ls --all` | **Pass**, no missing/invalid dependency tree. |
| `npx expo install --check` | **Exit 1**, seven recommendations below. |
| `npm audit --json` | **3 moderate, 0 high, 0 critical** entries; fingerprint/minimatch chain. |
| `npx expo export --platform ios --platform android --output-dir .expo/final-readiness-export` | **Pass**, iOS 1290 modules / 3.4MB Hermes; Android 1447 modules / 3.8MB Hermes. |
| Live public CityBikes request through existing parser | **323 stations, 0 skipped, 323 normalized source timestamps**; point-in-time workstation result. |
| Asset path existence / source reachability / tracked-env checks | **Pass** within the scopes above; placeholders still remain. |
| Staged and unstaged `git diff --check` | **Pass**; Git reports Windows LF/CRLF normalization notices. |
| Physical iPhone/Android, hosted A/B RLS, real user review, native branding | **Not run**. |

Local ignored evidence: `.expo/final-readiness-tests.log`, `.expo/final-readiness-export.log`, `.expo/final-readiness-export/metadata.json`, `.expo/final-readiness-dependency-tree.log`, `.expo/final-readiness-audit.json`. Exports embed public client configuration; do not treat them as secrets-free source deliverables. Export warnings concerned `NO_COLOR`/`FORCE_COLOR` terminal settings, not failed bundles.

| Package | Installed | Current Expo recommendation |
| --- | --- | --- |
| `@expo/ui` | 58.1.0 | ~58.1.2 |
| `expo` | 58.1.1 | ~58.1.3 |
| `expo-router` | 58.0.34 | ~58.1.0 |
| `expo-secure-store` | 58.0.3 | ~58.0.4 |
| `expo-status-bar` | 58.0.5 | ~58.0.6 |
| `react-native` | 0.88.1 | 0.88.2 |
| `react-native-screens` | 4.30.1 | ~4.31.0 |

These are recommendations, not reproduced runtime failures. No broad SDK/native/auth package update was made during this focused cleanup. The December 3 compatibility pass is historical and does not override today's result. npm proposes Expo 52.0.49 as a forced vulnerability fix; that SDK downgrade was not applied. The audit JSON records both current minimatch advisories, including [glob amplification](https://github.com/advisories/GHSA-g3hv-75wg-m249) and [escape matching](https://github.com/advisories/GHSA-c859-jr93-m5j4).

## Missing requirements and presentation evidence

| Priority | Missing / unverified | Completion evidence needed |
| --- | --- | --- |
| Must | Approved RIDE launcher/adaptive/monochrome/favicon/splash assets | Actual assets, config readback and native cold-launch screenshots/video. |
| Must | Hosted favourites deployment, persistence and isolation | Owner's schema/policy readback plus real A saves → online restart → B cannot see/change A rows; record build/device/date without credentials. |
| Must | Current-device functional smoke/rehearsal | Both Bike/Dock, map/list, detail/back, directions, Saved, sign-out, offline/retry and scroll checks on intended phone. |
| Must | Seven Expo compatibility recommendations | Coordinated compatible maintenance followed by lint/tests/types/exports and device checks; no pass claim now. |
| Must | Real review evidence and task timing | Anonymous tester observations in PLAN.md, actual unassisted find-a-bike time, blockers and retest. Ten seconds is a target, not a measured result. |
| Must | Presentation, backup video and source hand-in | Slides, screenshots, locally playable video and reviewed source ZIP. None found in repository inventory. No uploads authorized. |
| Should | Map/List list-offset restoration | Explicit decision/fix within a separate approved correction and physical retest; currently resets. |
| Should | Final Figma/moodboard documentation | Existing Figma URL/moodboard PNG retained; annotated 6–8 actual UI references and reviewed final states not evidenced locally. No new Figma review performed. |
| Should | Android, accessibility and reduced motion | Actual small-screen/large-text/VoiceOver or TalkBack/keyboard/safe-area results, map attribution and transitions. |
| Should | GitHub delivery/access | Origin points to `https://github.com/JoaquinHolthof/ride-app.git`; ten local commits include meaningful feature work. Verify remote visibility, `wimva` access if private, and final synchronization. No remote permission/sync check performed. |

Historical documents record user-confirmed iPhone Phase 3.1 scrolling recovery and Phase 4.1 email/session/map success. Those are valid historical reports, **not verification of the current post-cleanup build, native OAuth or hosted favourites**. No new tester feedback was invented.

README now starts with reproducible lockfile/environment/setup/check steps and distinguishes Expo Go email flows from native OAuth. CityBikes attribution exists in app List/detail/Saved/data-panel/fallback states and README; the endpoint requires no CityBikes API key. Keep source attribution in slides/video too. A repository with the current source, migration, lockfile, plans and example configuration is locally reviewable, but final delivery is still pending.

## Presentation talking points

1. **User problem:** Antwerp riders need either a bike or a return dock; explicit modes change availability emphasis/filtering. No reservation or guaranteed availability.
2. **Design:** original carbon/forest/lime direction, prominent counts, compact persistent tabs and native map with list fallback. Acknowledge remaining launcher/splash placeholders.
3. **Data path:** one public CityBikes endpoint → validated parser → shared in-memory store → map/list/detail. Preserve zero versus unknown; show source time as well as fetch age; refresh manually without polling.
4. **Account ownership:** Supabase Auth + one favourites table storing only user UUID and station ID; RLS enforces ownership. Demonstrate hosted persistence only once independently verified.
5. **Architecture:** Expo Router origin stacks, small native components, stable-ID FlatLists and separate API/state/UI modules. Clusters reduce map density without inventing coordinates.
6. **Quality and limits:** 125 automated tests, lint/types/native exports, safe cleanup; distinguish simulated/local RLS from hosted/device evidence. State open compatibility, scroll and branding work honestly.

## Suggested live demo sequence

Rehearse on the intended phone first. Run `npx expo start --clear`, scan the QR code in compatible Expo Go, and use an already confirmed demo account. Use a configured development build only if native Google/callback behaviour is part of the demonstrated scope. Never expose passwords, tokens, confirmation URLs or dashboard secrets on the projector.

1. Start with a restored signed-in session and explain the two goals. Measure the find-a-bike task only if actually timed; keep login time separate.
2. In Explore, select **Find a bike**, inspect map clusters and a real station preview. Open details, compare both counts and source age, then Back.
3. Switch to **Find a dock**. Open List, search a station name, apply Available, and open the matching detail. Show zero/unknown only when actually present; explain deterministic fixtures if absent.
4. Show bookmark pending → confirmed state, open Saved, open the same station and return via Back/tabs. After hosted verification, restart online and demonstrate persistence; use a second dedicated account for isolation evidence.
5. Scroll List, open detail and return; switch Saved/Account/Explore and inspect retained mode/search. Explicitly acknowledge the current List → Map → List offset reset. Check map camera separately, including active filters.
6. Open Get Directions, verify destination, return to RIDE. Explain external-map origin/permissions and the absence of RIDE GPS tracking/reservations.
7. Open data status/attribution, then refresh after cooldown. For a rehearsed offline segment, load data first, disable connectivity, refresh, show retained counts with cached/error warnings, reconnect and retry. A cold offline launch is a separate failure/recovery case.
8. Finish with Account → Sign Out and protected-route behaviour. Show the dated audit results and remaining work. Avoid live first-time signup/Google setup until previously verified; use backup footage if network/tiles fail.

## Backup video checklist

- [ ] Record the exact demo build/version/date and phone/OS; repeat smoke checks after any dependency or asset correction.
- [ ] Capture portrait footage with readable counts, safe areas and visible feedback; enable Do Not Disturb and hide identifying notifications/account details.
- [ ] Include both Bike/Dock goals, Map/List/search/filter, preview/detail/Back, directions and CityBikes credit.
- [ ] Capture real confirmed save, Saved list, online restart persistence and account isolation only after hosted tests pass.
- [ ] Include loading plus a rehearsed cached-offline failure/recovery; label any simulated fixture footage clearly. Never present fixtures as a live outage or real user review.
- [ ] Show actual launch branding if corrected; do not edit Expo placeholders out to imply they are complete.
- [ ] Add concise narration/titles covering source freshness, Supabase ownership, no reservations and remaining limitations.
- [ ] Review the entire exported video for readability/audio and exposed credentials/links; play it locally without internet on the presentation machine.
- [ ] Keep an accessible local backup and charger/cable; prepare slides/screenshots and a secrets-free source ZIP without `node_modules`, environment files, `.git` or generated bundles. Retain placeholder `.env.example`.
- [ ] Upload/share only after explicit authorization. No video, deck or ZIP was created by this audit request.

## Remaining risks

- **Demo dependence:** restored sessions, hosted RLS/configuration, email delivery, external directions and map tiles depend on systems not end-to-end verified here. Use the existing setup guides and rehearsal before claiming success.
- **Packaging:** placeholders and unspecified RIDE splash image remain. Native identifiers/signing, Android standalone Maps setup and release builds are separate distribution work, not covered by Hermes exports.
- **Compatibility/security tooling:** seven Expo recommendations, three moderate audit entries and the CLI-selected ESLint deprecation remain; no forced SDK downgrade or speculative auth change.
- **Freshness/offline:** data can age in persistent tabs until refresh. Both station and favourite caches are memory-only; a process restart offline cannot reproduce the loaded-cache demo.
- **Usability:** list-offset reset across Map/List, filtered-map refitting, Saved's default bike emphasis, native text/layout/focus/gesture behaviour and actual task timing remain documented limits. No redesign added.
- **Evidence/delivery:** missing current device/user-review artifacts and staged/unstaged changes mean HEAD alone is not the audited working tree. Review all changes before any later authorized commit; no Git history rewritten.

Suggested commit after review (not executed): `chore: audit final readiness and clean unused starter assets`.

Reference checks: [Supabase changelog](https://supabase.com/changelog.md), [ownership RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security), [Expo lint](https://docs.expo.dev/guides/using-eslint/), [SDK 58 splash](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/). These support the audit boundaries; they do not prove this project's remote configuration.
