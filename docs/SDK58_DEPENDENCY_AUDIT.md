# RIDE — SDK 58 dependency compatibility audit

Date: **3 December 2026**. Baseline: `bc36587`, clean working tree. This maintenance supersedes the dependency warning recorded earlier in [Lesson 08 QA](LESSON08_QA.md).

## Installed and recommended versions

The online Expo CLI reported these seven recommendations before installation. They match the official SDK 58 reference pages linked below. `package.json` now uses the recommended tilde ranges; `package-lock.json` records the exact installed versions.

| Package / official reference | Before | Expo recommendation | Installed after |
| --- | --- | --- | --- |
| [@expo/ui](https://docs.expo.dev/versions/v58.0.0/sdk/ui/) | 58.0.29 | ~58.1.0 | 58.1.0 |
| [expo](https://docs.expo.dev/versions/v58.0.0/) | 58.0.26 | ~58.1.1 | 58.1.1 |
| [expo-crypto](https://docs.expo.dev/versions/v58.0.0/sdk/crypto/) | 58.0.8 | ~58.0.9 | 58.0.9 |
| [expo-glass-effect](https://docs.expo.dev/versions/v58.0.0/sdk/glass-effect/) | 58.0.5 | ~58.0.6 | 58.0.6 |
| [expo-image](https://docs.expo.dev/versions/v58.0.0/sdk/image/) | 58.0.18 | ~58.0.19 | 58.0.19 |
| [expo-router](https://docs.expo.dev/versions/v58.0.0/sdk/router/) | 58.0.32 | ~58.0.34 | 58.0.34 |
| [expo-splash-screen](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/) | 58.0.14 | ~58.0.15 | 58.0.15 |

**The SDK remains 58.** Expo's resolved configuration reports `sdkVersion: 58.0.0` before and after the Expo package update to 58.1.1. No SDK override or migration was introduced. React **19.3.0**, React Native **0.88.1**, Maps **1.29.11**, Supabase **2.119.2**, SecureStore **58.0.3** and WebBrowser **58.1.0** remain unchanged. Node **24.15.0** satisfies Expo 58.1.1's declared engine range.

Applied using [Expo CLI's compatible dependency installer](https://docs.expo.dev/more/expo-cli/#installing-dependencies):

```powershell
npx expo install expo@~58.1.1 @expo/ui@~58.1.0 expo-crypto@~58.0.9 expo-glass-effect@~58.0.6 expo-image@~58.0.19 expo-router@~58.0.34 expo-splash-screen@~58.0.15
npm update cross-spawn
```

Exactly seven direct dependencies changed; none were added. Expo's installer also resolves its transitive toolchain/native dependencies, including CLI 58.1.23, Metro 58.1.0, fingerprint 0.22.0, Babel preset 58.0.28 and modules-core 58.2.1. Relative to the baseline lockfile, there are 26 added paths, 4 removed paths and 74 changed versions, including the seven direct changes and the targeted security update below. These are resolved dependency-tree changes, not additional app features. No overrides or forced peer resolutions were introduced; `npm ls --all` passes.

The installer automatically appended an Image config plugin; that addition was removed to preserve the existing configuration. Final `app.json`, app source, tests, authentication, SQL and distribution configuration are unchanged.

## Compatibility risks and boundaries

| Area | Assessment and remaining verification |
| --- | --- |
| Expo Go | The updated Expo libraries are supported in the SDK 58 reference. Use an SDK 58-compatible Expo Go client and restart Metro with `npx expo start --clear`. Go supplies its own native modules; JavaScript exports cannot prove compatibility with the actual installed phone client. Email login, station flows and Saved remain candidates for Go smoke testing. |
| React Native Maps | Version 1.29.11 and RN 0.88.1 stay fixed; the [SDK 58 Maps reference](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/) lists Expo Go support. Native pins, selection, clustering and map gestures still need phone verification. Standalone Android provider configuration remains subject to the existing setup; no new API keys or provider changes were made. |
| Supabase | Client, SecureStore and WebBrowser versions and all session/RLS logic stay fixed. Crypto 58.0.9 affects the native randomness/SHA-256 adapter used for S256 PKCE, so existing installed-client/session/callback tests were rerun. Native crypto is adapted in tests; real secure storage, confirmation and Google flows remain device/provider checks. |
| Expo Router | Patch 58.0.34 remains within SDK 58. Existing `expo-router/js-tabs`, protected routes and native-intent handling compile; navigation/auth regression tests pass. Tests adapt navigation/native components, so cold links, Back behaviour and account-switch navigation still need native checks. |
| Native modules / development builds | Updated Expo modules include native code. Rebuild an existing custom development client against this lockfile before validating those native changes; an old binary is not upgraded by restarting Metro. No prebuild, native build or distribution change was executed. See [Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/). |
| Google / mobile callback | The update does not make app-scheme OAuth work in Expo Go. Google and `rideapp://auth/callback` still require a configured native development/production build and the existing [auth setup](AUTH_SETUP.md), consistent with [Expo authentication guidance](https://docs.expo.dev/guides/authentication/). |
| Image, UI, GlassEffect, splash | RIDE has no direct source imports of Image, UI or GlassEffect; dependencies may still use them. GlassEffect's actual glass rendering requires supported iOS versions and otherwise falls back. Splash appearance is not fully represented by Go/development clients; verify a release build before claiming launch-screen parity, as required by the [SplashScreen reference](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/). |

## Security audit and remaining warnings

Before maintenance, `npm audit` reported **3 moderate and 1 critical** findings. After the seven Expo updates, the critical finding remained. A targeted `npm update cross-spawn` resolved **7.0.6 → 7.1.2**, within both parents' existing `^7.0.6` ranges (`@expo/spawn-async` and `@react-native/debugger-shell`). The [Windows batch-command injection advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) is patched from 7.1.0. This affects tooling that passes untrusted arguments through Windows batch commands; no app dependency or authentication implementation was added to fix it.

Final `npm audit`: **3 moderate, 0 high, 0 critical**, exit **1**. The three entries are one dependency chain: `expo → @expo/fingerprint → minimatch`, not three independently demonstrated app vulnerabilities. Installed fingerprint **0.22.0** requires minimatch **^10.2.6**, resolved to **10.2.6**. Two upstream advisories remain:

- [Glob-pattern amplification denial of service](https://github.com/advisories/GHSA-g3hv-75wg-m249), patched in 11.0.1.
- [Incorrect literal matching from minimatch.escape](https://github.com/advisories/GHSA-c859-jr93-m5j4), patched in 11.0.8.

Fingerprint uses minimatch for project path/ignore matching in Node tooling. Malicious patterns can affect tooling availability; incorrect escaping can affect consumers that rely on literal matching for filtering. No direct RIDE runtime import or use of `minimatch.escape` in the inspected fingerprint build was found. This is a dependency/source assessment, not an exploit test or proof of zero exposure.

The current patched minimatch major is outside fingerprint's declared range. npm proposes Expo **52.0.49** as its forced chain fix, which violates the SDK 58 constraint. No forced fix, downgrade or unsupported major override was applied. Track an upstream SDK 58-compatible fingerprint fix and rerun the audit when it is available; keep build inputs and ignore patterns trusted in the meantime.

Metro also emitted `NO_COLOR` ignored because `FORCE_COLOR` is set. This affects terminal colouring only; both exports completed successfully. Git's Windows LF/CRLF notices concern checkout line endings, not runtime compatibility. There are no remaining Expo dependency-version or npm dependency-tree errors.

## Validation after all dependency changes

| Command | Result |
| --- | --- |
| `npm test` | **104 passed, 0 failed, 0 skipped** |
| `npx tsc --noEmit` | **Passed**, exit 0 |
| `npx expo install --check` | **Passed**, exit 0: dependencies up to date |
| `npm ls --all --json` | **Passed**, exit 0; no invalid/missing dependency tree |
| `npx expo export --platform ios --platform android --output-dir .expo/sdk58-compat-export` | **Passed**, exit 0; iOS and Android Hermes bundles |
| `npm audit --json` | **Exit 1**, three moderate entries described above |
| `git diff --check` | **Passed** |
| Physical device / hosted providers and database / signed native build | **Not run** |

The existing suite covers CityBikes parsing/cache/availability, map selection/clustering, UI recovery/accessibility wiring, auth restoration and secure storage, PKCE initiation/callback/cancellation, favourites account isolation and local Postgres RLS. No app logic or new test cases were needed for this dependency-only change. Local fixtures and mocked native modules do not verify hosted settings or physical-device behaviour. Export artifacts and audit snapshots are under ignored `.expo/`; no credentials or private artifacts are added to source.

## Phone smoke test still required

1. Restart Metro with `npx expo start --clear` and open SDK 58-compatible Expo Go on iPhone. Confirm email login, restart/session restore and sign-out.
2. Switch Bike/Dock and Map/List; select a marker/cluster, open details, return with Back, search/filter, refresh and check directions. Verify the persistent tabs and native map render normally.
3. Save/unsave, reopen Saved and switch accounts; confirm no cross-account content. Check cached offline data and retry after reconnection.
4. On a rebuilt, configured development client, check cold/warm email callbacks and Google success/cancel/error using [AUTH_SETUP.md](AUTH_SETUP.md). Do not test these scheme flows in Expo Go.
5. Repeat the main navigation/map smoke test on Android. Check final splash appearance separately in a release build when one is prepared.

## Exact changed files

`package.json`, `package-lock.json`, `PLAN.md`, `CHECKLIST.md`, `README.md`, `docs/LESSON08_QA.md`, and this new `docs/SDK58_DEPENDENCY_AUDIT.md`.

No commit or push was made. Suggested commit after review: `chore: align dependencies with Expo SDK 58 recommendations`.
