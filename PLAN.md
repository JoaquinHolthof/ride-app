# RIDE — Velo Reimagined

## Native branding integration — 2026-12-14

Preserve the approved carbon/forest/lime moodboard and all existing app settings, plugins, `rideapp` scheme, authentication and navigation. The requested final filenames are absent; the owner approved using `Ride logo.png`, then explicitly approved mechanical preparation of an opaque 1024 × 1024 carbon icon and using the unchanged logo for the centered native splash. Preserve both supplied originals, including the unused portrait `mobile-splashscreen.png`. Configure the common/iOS icon and the installed SDK 58 `expo-splash-screen` plugin with carbon `#101512`, width 200 and `contain`. Keep existing Android adaptive and web assets until suitable replacements are supplied. Verify PNG decoding, dimensions, opacity and source integrity, then run types, Expo dependency checks, lint/tests and both native bundle exports. Document native iPhone verification and remaining placeholders; no commit, push or native build/upload.

## Final branding and release polish — 2026-12-12

Preserve the approved carbon/forest/lime moodboard, feature freeze and existing auth/data/navigation architecture. Inventory actual branding files and document SDK 58 formats, dimensions, safe areas and exact original-artwork paths; do not generate artwork or configure nonexistent files. Compare all seven current Expo recommendations with installed versions and upstream changes before applying the coordinated SDK 58-compatible set through Expo CLI. Correct the confirmed Explore List remount/scroll loss without changing filtering, data fetching, map gestures or routes. Run regression tests, lint, types, compatibility and native exports; update the final report with device/artwork limits. Preserve existing staged work; no Supabase settings, forced upgrades, commits or pushes.

Outcome: all seven recommendations resolved within SDK 58; **127 tests**, lint, TypeScript, compatibility/dependency tree and both native exports pass. Visited Explore List remains mounted across Map/List; native offset verification is pending. [Branding handoff](assets/branding/README.md) defines original asset paths and exact delivery specifications; no original artwork is present, so active asset configuration stays unchanged. Three moderate audit findings, device/hosted proof and presentation evidence remain open. No commit/push or Supabase changes.

## Lessons 09 & 10 final readiness audit — 2026-12-12

Feature freeze: retain the approved Figma/moodboard direction, carbon/forest/lime palette and all existing flows. Inspect Supabase favourites, branding configuration/assets, feedback/freshness/navigation/scroll behaviour and every screen state. Configure the existing lint command if needed, fix valid lint findings and remove only demonstrably unused starter material/dependencies after checking runtime and peer requirements. Re-run lint, tests, TypeScript, Expo compatibility and native bundle exports. Record source/automated evidence separately from hosted database, device and real tester evidence in `docs/FINAL_READINESS.md` and `CHECKLIST.md`. Preserve pre-existing staged work; no auth architecture, Supabase settings/SQL, major UI flow, commit or push changes.

Outcome: lint is configured and clean; **125 tests**, TypeScript, dependency tree and iOS/Android exports pass. Removed only unused Expo Device/Image and the unreferenced starter splash image. Current Expo compatibility reports **seven recommendations**; branding placeholders, List/Map scroll-offset reset and current hosted/device/presentation evidence remain open. See [FINAL_READINESS.md](docs/FINAL_READINESS.md) for all ten audit results, demo sequence and backup video checklist. No commit/push or remote changes.

## SDK 58 runtime warning fix — 2026-12-03

Preserve the approved carbon/forest/lime UI and current dependency versions. Verify the configured hostname without credentials, migrate the existing Supabase client from its legacy processLock option to the installed SDK's lockless coordination, and keep the serialized SecureStore adapter. Replace deprecated Router settings with equivalent anchors. Bound stalled auth transport/restoration, keep refresh foreground-only and deduplicated, and test refresh/sign-out/account-switch races, failure cooldowns and deep-link Back targets. No new features, remote settings, SQL, builds, commits or pushes.

Outcome: removed the deprecated lock option, retained serialized secure persistence, migrated all three Router anchors, added 10-second auth transport and 15-second restoration deadlines, and deduplicated native foreground refresh. **123 tests pass** (19 new), TypeScript/Expo checks and both native exports pass. The configured hostname resolves through the workstation OS and Auth health returns **200** with the configured publishable key; the earlier iPhone DNS failure remains unverified. Full warning causes, evidence limits, changed files and phone steps: [RUNTIME_WARNINGS.md](docs/RUNTIME_WARNINGS.md). Dependency versions are unchanged in this task.

## SDK 58 dependency compatibility maintenance — 2026-12-03

Apply only the seven recommendations verified against the current SDK 58 CLI and official versioned documentation: Expo 58.1.1, Expo UI 58.1.0, Crypto 58.0.9, GlassEffect 58.0.6, Image 58.0.19, Router 58.0.34 and SplashScreen 58.0.15 (Expo-recommended tilde ranges). This is maintenance within SDK 58, not an SDK migration. Preserve React Native 0.88.1, Maps 1.29.11, Supabase 2.119.2, all UI/auth/database code and the approved moodboard. Use Expo CLI; inspect the lockfile, rerun all tests/TypeScript/dependency checks and both native exports, and document remaining warnings. No force-audit fix, native build, remote change, commit or push.

Outcome: all seven recommended versions installed and SDK configuration remains **58.0.0**. A targeted transitive `cross-spawn` update **7.0.6 → 7.1.2**, within both parents' declared ranges, clears the pre-existing critical Windows tooling advisory. **104 tests**, TypeScript, Expo dependency check, dependency-tree check and iOS/Android Hermes exports pass. Three moderate findings remain in Expo's fingerprint/minimatch tooling chain; the available forced SDK downgrade is rejected. No application/configuration/SQL changes. See [the full version table, compatibility assessment and remaining warnings](docs/SDK58_DEPENDENCY_AUDIT.md). Phone and rebuilt-development-client smoke tests remain pending.

## Lesson 08 pre-review QA — 2026-12-03

Current scope: inspect every existing screen and recovery path, navigation/authentication/Saved, source freshness and accessibility. Preserve the approved carbon/forest/lime moodboard, existing features and database ownership boundaries. Fix only reproducible technical defects; do not redesign, add features, change remote settings, commit or push.

Baseline: clean working tree, 97 passing tests and TypeScript passing. The current online Expo dependency check recommends seven package updates; the earlier Phase 5 compatibility result is historical. Record exact evidence and remaining device checks in `docs/LESSON08_QA.md`. Targeted regressions will cover retained-cache labels during refresh, clock-skew freshness, and Map recovery when station coordinates are absent.

Outcome: **104 tests pass**, TypeScript and both native bundle exports pass. Fixed the targeted state defects, Map fallback attribution/retry wording, and pressed-label contrast. At the end of Lesson 08 QA, Expo's seven package recommendations remained unresolved and no dependencies had changed. The subsequent SDK 58 maintenance section above records their resolution. Source-level accessibility inspection is complete, but native layout/VoiceOver, real task timing and hosted provider/RLS verification are not. See [the dated audit](docs/LESSON08_QA.md) for distinct findings, fixes and untested assumptions. No new features, redesign, remote changes, commits or pushes.

## Review feedback

Leave these fields empty until a real tester completes a session. Copy this template per session; keep audit hypotheses separate from observed behaviour. Do not record credentials, tokens or confirmation links.

| Field | Real tester observation |
| --- | --- |
| Tester ID (anonymous) | |
| Date / course week | |
| Device / OS / app build | |
| Text size / accessibility settings | |
| Network / signed-in starting state | |
| Task attempted | |
| Completed without help? | |
| Time to identify an available bike station | |
| Actual steps / wrong turns / hesitation | |
| What the tester said (exact quote) | |
| Observed blocker or error | |
| Screenshot / recording reference (with consent) | |
| Severity / agreed follow-up | |
| Owner / target week | |
| Retest result | |

## Week 9 action plan

Course-week labels, not assumed calendar dates. Priorities are audit recommendations, not tester feedback.

| Priority | Action | Completion evidence |
| --- | --- | --- |
| Must | Safe QA fixes and automated SDK 58 dependency maintenance are complete; run the remaining device smoke tests before the review build. | Regressions pass; record exact dependency-check outcome and native bundle/device results after any update. |
| Must | Verify hosted favourites setup and two-account isolation using the existing owner-run procedure; confirm working email login/confirmation for the review account. | Owner records dashboard/migration state and real account A/B results; no secrets in notes. |
| Must | Run the find-a-bike task on a physical iPhone from a restored session, including Map/List, selection, details and Directions. | Record unassisted completion, time against the 10-second goal, wrong turns and failures in Review feedback. |
| Must | Test first-load failure, cached offline recovery, retry cooldown, Saved write failure and sign-out/account switch. | Actual device observations and recovery outcomes. |
| Should | Test VoiceOver, largest Dynamic Type and a small home-indicator iPhone; check keyboard, preview scrolling, touch targets and modal focus. | Screen-specific issues recorded, with reproduction steps. |
| Should | Observe whether testers discover search in List and understand station clusters, cached data and Saved's default bike emphasis. | Real observations before any UX decision. |
| Could | Collect consented screenshots/video of the existing flow and identify repeated findings. | Evidence for the review; no feature expansion. |

## Week 10 action plan

| Priority | Action | Completion evidence |
| --- | --- | --- |
| Must | Triage real week 9 feedback; fix confirmed core-task blockers within the agreed scope and retest them. | Before/after reproduction and tester retest; new features require a separate decision. |
| Must | Repeat tests, TypeScript, Expo dependency check and native bundles against the exact review build; repeat iPhone smoke tests after changes. | Dated results, build/version and unresolved issues listed honestly. |
| Must | Rehearse the lesson review with a working phone, login access, attribution, current docs and an honest offline fallback. | Full demo completed on the intended device. |
| Should | Verify Android navigation/maps/accessibility and configured development-build OAuth if those are part of the demo. | Real success/cancel/error observations; otherwise explicitly exclude from verified claims. |
| Should | Resolve remaining documentation ambiguity and smaller confirmed usability defects; remeasure the find-a-bike task. | Updated feedback rows and repeat timing, without invented improvement claims. |
| Could | Assemble existing screenshots, presentation/demo material and a secrets-free source ZIP without node_modules. | Locally reviewed artifacts; no automatic commit, push or upload. |

## Assignment
Minor Visual Code (2026–2027), Option 1: Velo Antwerpen. React Native / Expo. A fresh UI (do not reuse original Velo Antwerpen styling). Every station needs a dedicated details screen showing available bikes and parking spots. Phase 4.3 authorizes Supabase authentication and per-user favourites with RLS; no custom backend.

## One-line concept
**RIDE. — Find a bike. Find a dock. Keep moving.** A two-mode urban mobility app designed around the actual decision a rider needs to make next, not around a default map or list.

## Target users and contexts
- Students and city residents in Antwerp, often outdoors, in a hurry, using one hand.
- Borrowing: locate a station with a bike quickly.
- Returning: locate a station with an available dock quickly.
- Need to know the source update time and be able to retry if availability changes.

## Core task
Within 10 seconds, choose **Find a bike** or **Find a dock**, discover a suitable station, and view its live counts.

## Key UX decision
The first screen presents two explicit goals. A station's visibility and ordering depend on the selected mode; never imply that availability is guaranteed, or that the API can reserve a bicycle.

## Screens (as built for Lesson 08 review)
1. **Authentication / entry** — restore a session or log in/sign up, then open Explore. No separate Home screen.
2. **Explore / Map & list** — real map with station pins, segmented modes, station-name search and availability sorting/filtering in List. No GPS permission or nearby-distance sorting.
3. **Station Details** — station name, available bikes (`free_bikes`), free docks (`empty_slots`), last data timestamp, favourite toggle, open directions, and availability status. Required for every station via dynamic route `station/[id]`.
4. **Saved** — account-owned station IDs persisted in Supabase, current counts from the shared CityBikes cache; no private on-device disk copy in Phase 4.3.
5. **Account** — current account and sign-out. Data-source acknowledgement, freshness and limitations live in the existing data panel and station/list/Saved content; no separate Settings screen.

## Full user flows
### A. Borrow a bike
Launch → restore session or log in → Explore → Find a bike (stations filtered/sorted for bikes) → Station pin/card → Station Details → Open directions (external map) → return to app.

### B. Return a bike
Launch → restore session or log in → Explore → Find a dock (stations filtered/sorted for free docks) → Station pin/card → Station Details → Open directions.

### C. Save a station
Station Details or selected preview → Tap save → acknowledge Supabase write → Saved → Select saved station → Station Details. Persist only the user's UUID and station ID; counts remain public CityBikes data.

### D. No location permission
RIDE requests no location permission → Antwerp-wide map/list works → optional manual list search → Station Details. External directions handle the origin and any permissions in the maps app.

### E. No bikes or docks
Current mode → no stations fulfilling chosen criteria → explain situation, offer other stations/list, switch mode or refresh. Display zero explicitly, not as an absent value.

### F. Network error
Station fetch fails → explain data is unavailable → retry action; if cached stations exist, keep them visible and labelled with their timestamp, including while a retry is pending.

## API documentation
- Base: `https://api.citybik.es/v2/`
- Velo network: `https://api.citybik.es/v2/networks/velo-antwerpen`
- Data: `network.stations[]` containing `id`, `name`, `latitude`, `longitude`, `free_bikes`, `empty_slots`, `timestamp` (some fields/extra vary).
- Source: https://docs.citybik.es/api/v2
- Public API limit: 300 requests/hour; do not poll unnecessarily. Cache results and provide pull-to-refresh and timestamp.
- Attribution required by CityBikes; link to https://citybik.es within the app.
- No station reservation or guaranteed availability promised.

## UI States
First load, loading, success, zero bikes, zero docks, empty search, failed request, offline cached, invalid/stale station, location denied, no favourites. State must be visible and provide useful recovery.

## Look and feel / moodboard
**Urban editorial / street utility / high-contrast transit graphic design.** Original branding distinct from current Velo Antwerpen.
- Colors: carbon `#101512`, dark forest `#1D2620`, acid-lime `#D8FF6A`, warm white `#FAF8EE`, muted mint `#A5B5A6`.
- Typography: oversized condensed-feeling display hierarchy and clean readable UI sans-serif; implementation should use available licensed fonts.
- Visual language: high-contrast availability counts, bold segmented mode switch, dark map, large buttons, restrained motion.
- Avoid: reproducing Velo's original colors, UI conventions, and navigation sequence.
- Reference Figma: https://www.figma.com/design/WLLdGhsuiJPZy6fQiHIlPU
- NOTE: Initial Figma map is an illustrative vector graphic, **not** a geographically accurate map; actual implementation must use real station coordinates on a real map or accurate list.

## Architecture proposal (after design approval)
- Expo Router + TypeScript
- API client in `src/api/citybikes.ts`, with input validation and refresh handling
- Shared state for selected mode, station data, loading/error, timestamp
- `src/components/StationCard`, `AvailabilityCount`, `ModeSwitch`, `MapStationPin`
- Map implementation after checking Expo Go-compatible map SDK for both platforms; provide list fallback
- Supabase favourites table with per-user RLS; account-scoped in-memory client state
- Optional expo-location permission; never block core usage
- External navigation link using OS maps
- Supabase Auth and the single favourites table are authorized through Phase 4.3; no custom backend or other application tables.

## Priorities
### Phase 5: complete mobile UI/UX polish (current scope)
- Follow the approved urban editorial carbon/forest/lime moodboard. Preserve all CityBikes, auth, favourites ownership/RLS, geographic clustering and native-map behaviour.
- Use one protected Expo Router tab shell: Explore, Saved, Account. Explore and Saved each own a stack with shared station-detail UI, so the bottom bar persists and Back returns to the originating tab. Map/List stays inside Explore; remove redundant header navigation. The bar owns bottom safe-area padding; tab screens own top/side insets.
- Replace large Save buttons with a 44 pt bookmark beside station names, outlined/filled confirmed state, busy feedback and accessible recovery for errors. Keep the existing favourites API/store unchanged.
- Suppress native marker callouts by removing titles/descriptions; preserve native pins, accessibility labels, selection ring and clustering. Keep the custom preview bounded and scrollable at large text sizes.
- Tighten details around name/bookmark, prominent counts, Get Directions and concise metadata; retain closed/unknown/zero information, source age, optional technical detail and CityBikes attribution.
- Use a small data-status indicator opening refresh/retry/source details. Fresh, cached, loading, connection failure/offline and other errors must have accurate text and distinct non-green stale/error colours. No assumed connectivity detection.
- Run full regression/RLS tests, TypeScript, Expo dependency checks and native bundle exports; document device checks. No commits, pushes, remote SQL or provider changes.

### Phase 4.3: authenticated Supabase Saved stations (current scope)
- This explicit request supersedes the local-only/no-database restriction for favourites. Store only `user_id` and CityBikes `station_id` in `public.favourites`; a composite primary key prevents duplicates and indexes ownership queries. RLS and SELECT/INSERT/DELETE-only grants enforce ownership; no UPDATE/public access or service-role app key.
- Deliver a CLI-created, version-controlled migration and exact SQL Editor setup plus two-account attack tests. Never execute remote SQL automatically.
- Preserve approved carbon/forest/lime styling and map layout. Add shared Save/Unsave controls to details and selected previews, a protected Saved route and compact navigation. Counts come from the existing CityBikes cache, including explicit zero/unknown values and stale/offline labelling.
- Scope the in-memory favourites store to the authenticated user, discard old asynchronous responses on account changes, cancel outstanding work on unmount and clear data on sign-out. No private favourites are persisted to disk or queued offline. Failed writes retain confirmed state; refresh on entry/foreground and manually, without polling or Realtime.
- Test API parsing, write acknowledgement, duplicate saves, failed/offline requests and account-switch races, plus actual SQL policies in isolated local Postgres if feasible. Run the full suite, TypeScript, Expo compatibility and both native exports. Dashboard/device checks remain manual; no commits/pushes.

### Phase 4.2: email redirects and Google OAuth (historical scope)
- The explicit Phase 4.2 request authorizes Google via Supabase Auth. No application tables, favourites database or custom backend.
- Preserve the approved carbon/forest/lime moodboard, email/password flow, secure storage, protected routes and all CityBikes features. User confirms Phase 4.1 email auth, persistence and map/details on a physical iPhone.
- Keep the existing stable `rideapp` scheme. Use `rideapp://auth/callback` in development/production builds, PKCE code exchange and a callback route reachable regardless of session. Sanitize incoming navigation, deduplicate exchanges and show safe recovery for expired/invalid links.
- Expo Go retains email/password and manual login after browser confirmation. Document an owned HTTPS landing page and explicit redirect configuration; do not invent a deployment or use temporary LAN URLs. Google OAuth requires a development build.
- Reuse supported Expo browser/linking libraries; verify secure PKCE crypto on native. Add tests, TypeScript/dependency checks and native bundle exports. Dashboard setup and native builds remain manual; no automatic commits or pushes.

### Phase 4.1: email authentication (historical scope)
- The user's explicit Phase 4.1 request supersedes the initial no-auth/no-Supabase restriction for this slice. Use existing Supabase Auth only; no new tables, favourites database, OAuth or custom backend.
- Preserve the carbon/forest/lime moodboard and existing map layout. Add branded login/signup, confirmation guidance, startup/loading and recoverable error states, plus Account/sign out.
- Guard Explore, station details and Account with Expo Router protected routes. Restore the session before exposing routes; subscribe to auth changes and clean up listeners. Sign out removes protected navigation history.
- Use a singleton public-key client, Expo Go-compatible SecureStore persistence on native (chunked for native payload limits), process locking and foreground-only token refresh. Never log credentials, environment values or sessions; web preview uses memory-only sessions.
- Confirm email in the browser, then return to RIDE to log in; no token-bearing app URLs or OAuth callbacks in this phase. Document the required owned HTTPS confirmation landing page and Supabase email settings.
- Preserve the installed Supabase version, audit findings and unrelated user changes. Run regression/auth tests, TypeScript, Expo compatibility and native bundle checks; no commits or pushes.

### Phase 3.2: mobile UI polish
- Preserve the Phase 3.1 flex map layout, which the user reports now works on iPhone. Compact the branded header and segmented controls without reducing 44 pt targets or disabling text scaling.
- Keep the current geographical clustering and cluster-to-zoom logic; use count-only, restrained lime badges and retain distinct selection/availability states.
- Reorder details around the selected Bike/Dock task: station name, large counts, primary Get Directions, address and update time. Put raw coordinates in a collapsed technical section.
- Follow the existing carbon/forest/lime moodboard. Preserve shared data, cache, offline handling and Expo development tooling; add no dependencies. Validate regressions and both native bundles, with visual/Dynamic Type/VoiceOver checks on iPhone still required.

### Current implementation slice: Explore map and modes
- Phase 3.1 corrects confirmed iPhone issues: remove the percentage-height scrolling panels around the map; use a fixed compact header/mode control and a `flex: 1` map viewport. Search/filter UI lives in List. A deliberate bounded preview overlays the map only when selected; full data/refresh/attribution opens in a modal.
- Reduce pin congestion with a dependency-free, viewport-aware Web Mercator grid clusterer in TypeScript. Cluster badges represent groups, never relocated individual stations. Recompute after completed camera gestures; tap groups to zoom, and offer a member chooser for coincident/very close points. Individual station coordinates and selection remain exact.
- Keep selected stations outside their cluster with native pin/ring emphasis. Avoid hundreds of custom React marker children; only the much smaller set of cluster badges uses custom views. Count labels remain in native station callouts and the selected preview to avoid new label collisions.
- Investigate the reported blue gear separately from app layout. Do not change Expo development settings; document evidence and any unverified screenshot identification.
- Phase 3 opens Explore with explicit Find a bike / Find a dock controls, a real native map, and a retained list alternative. Both share the existing API cache and detail route.
- Sort by selected-mode availability descending; zero, unknown and closed stations remain distinguishable. Search station names and filter All / Available / Zero / Unknown locally without extra requests.
- Use Expo SDK 58's supported `react-native-maps` version, installed with Expo CLI. Default Apple Maps on iOS and Google Maps on Android work in Expo Go without app API keys. Standalone Android distribution requires Google Maps configuration later.
- Use native pins rather than hundreds of custom React marker views. Keep map gestures uncontrolled, memoize station derivations, and update marker appearance only when data/mode/selection changes.
- A selected pin opens a compact station preview with real counts and access to the existing details. Filtered-out or removed selections clear safely. External directions use real destination coordinates and do not require RIDE location access.
- No in-app location request or locate-me feature in this slice; no assumed user position. Persistent favourites, backend and auth remain deferred.
- Retain the moodboard's bold typography, dark surfaces and lime emphasis. Figma concept inspection was attempted but blocked by the account's MCP call limit; no pixel-match claim is made.
- Keep the approved carbon/forest/lime design and native safe areas. Use reusable station cards with explicit zero and unknown counts.
- Parse untrusted CityBikes fields before rendering. Share a session-memory cache between list and detail with a 60-second freshness window, in-flight request deduplication, a short retry cooldown and a request timeout. No polling or disk persistence in this phase.
- Manual refresh keeps the previous successful response visible on failure, clearly labelled as cached. Show fetch age separately from the station source timestamp; missing timestamps remain unknown.

**MVP:** Home modes, real API, list + search, station details, bikes/docks counts, loading/error, timestamps.
**Next:** Map, GPS, favourites, filters.
**Polish:** animation, accessibility, reduced motion, visual states, responsiveness.

## Quality and accessibility
- Thumb-friendly tap targets >=44 pt; native safe areas; web preview capped to phone width.
- All numbers legible outdoors; status and count not encoded by color alone.
- Manual refresh and cache prevent excess polling.
- Test iOS/Android, zero/empty/offline, station selection and app reopen.

## Submission plan
- New Git repository named `ride-velo-antwerpen` (do not reuse ATMOS repo)
- Meaningful commits by feature; user adds `wimva` collaborator if repository is private
- `PLAN.md`, user flow, moodboard, source attribution, README
- Full source ZIP without `node_modules`
- Final presentation and recorded demo video
- Do not push or upload anywhere without the owner's authorization.

## Phase 5 outcome — 2026-11-26

Implemented the protected tab shell and per-origin detail stacks, bookmark controls, compact Explore/Saved/Account layouts, larger detail counts, suppressed native callouts and source-aware status colours. Reused existing SDK 58 libraries; auth, favourites ownership/cache and CityBikes fetching/clustering logic are retained. All 97 tests, TypeScript, Expo dependency checks and iOS/Android Hermes exports pass. No native builds, hosted changes, commits or pushes. Exact manifest and pending iPhone/Android acceptance steps: [PHASE5_REVIEW.md](docs/PHASE5_REVIEW.md).
