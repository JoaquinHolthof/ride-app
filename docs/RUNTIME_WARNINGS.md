# RIDE — SDK 58 runtime warning investigation

Date: **3 December 2026**. Expo **58.1.1**, resolved SDK **58.0.0**, Supabase JS/Auth **2.119.2**, Router **58.0.34**. No packages or versions changed in this task. The preceding dependency-audit edits remain uncommitted and are preserved.

## Findings and corrections

| Warning | Confirmed cause / evidence | Correction or external boundary |
| --- | --- | --- |
| Supabase `auth.lock` deprecated | `src/auth/client.ts` explicitly supplied the SDK's `processLock`. This was a custom client option, not a RIDE-authored mutex. Installed Auth 2.119.2 warns when it is supplied. Supabase was already at this version before the Expo maintenance. | Remove that import/option and use the supported lockless default. Retain the SecureStore adapter's separate serialization. No blanket console suppression or timeout increase. |
| Lock acquisition timed out after **0ms** | The SDK's legacy automatic refresh tick attempts `_acquireLock(0, ...)`: zero means do not wait for a contended lock, not a zero-millisecond HTTP timeout. An installed-SDK regression fixture reproduces the exact warning while another operation holds `processLock`. | Lockless coordination removes this path. The exact lock holder on the reported phone is unknown; slow auth work or a competing development-time client could contribute. Native refresh now waits for session readiness and deduplicates AppState changes. |
| Router `unstable_settings.initialRouteName` deprecated | All three tab/nested-stack layouts still exported this legacy setting; the installed Router warns when reading it. | Replace with `anchor: '(explore)'`, `anchor: 'index'` and `anchor: 'saved'`. Explicit tab `backBehavior="initialRoute"` keeps Explore as the tab-level Back destination; it was already the first tab. Stack anchors preserve each detail screen's origin. |
| `AuthRetryableFetchError: hostname could not be found` | The error indicates a native hostname/network failure wrapped as retryable by Supabase. It is separate from the lock and Router deprecations. Current local configuration passes validation, resolves through the OS resolver and reaches Auth health with HTTP **200** using the configured publishable key. | No malformed current hostname or key mismatch was found. The original iPhone failure was **not reproduced**, and its cause is not established by this workstation check. Possible phone-network DNS/VPN conditions, an earlier outage or a stale phone bundle remain unverified. No hostname, key or remote setting was changed. |

Sources: [Supabase's official lockless migration](https://github.com/supabase/supabase-js/blob/master/packages/core/auth-js/migrations/lockless-coordination.md), [Expo Router anchor settings](https://docs.expo.dev/router/advanced/router-settings/), and the installed SDK source in `GoTrueClient.ts`, `lib/locks.ts` and `lib/constants.ts`. The Supabase changelog and [observability guidance](https://supabase.com/docs/guides/observability) were also checked.

## Hostname verification boundaries

The diagnostic loaded the same Expo environment files silently, used RIDE's `authConfig`, and inspected only URL structure/hostname and key-format validity. The URL is HTTPS, has a standard project hostname and no unexpected path, query or embedded credentials. The key passed the existing publishable-key validation. No keys, tokens, sessions or response bodies were printed or committed.

Results from this Windows machine:

- OS `dns.lookup` of the configured project hostname: **success**.
- OS lookup of `supabase.com` as a control: **success**.
- Credential-free HTTPS `/auth/v1/health`: **401**, proving DNS/TLS/gateway reachability.
- Same health endpoint with the configured publishable key in the request header: **200**. No login, token refresh, user mutation or database query was performed remotely.
- A separate direct DNS A-record query using Node's DNS resolver returned **ECONNREFUSED**. That probe does not establish missing project DNS: OS resolution and HTTPS both succeeded. It limits conclusions about raw DNS access from this environment.

This verifies the current local configuration and reachability, not the environment embedded in an earlier phone bundle, historical availability, or the phone's Wi-Fi/cellular resolver.

## Coordination, persistence and recovery

The installed SDK already supplies refresh single-flight, a storage commit guard and failure cooldowns. Its official migration supports dropping `processLock` in this version. RIDE has one module-level client and one native storage adapter; it does not depend on cross-process shared storage. Individual encrypted chunk reads/writes/removals remain serialized, and the manifest still publishes only after all chunks succeed. The adapter, storage keys, Keychain options, PKCE verifier storage and favourite ownership logic are unchanged.

The provider's subscriber stays synchronous and does not request another refresh from inside `TOKEN_REFRESHED`. Cleanup unsubscribes and stops refresh; it does not dispose the shared client on every Retry, since that client is reused. Installed-client tests verify that delayed refresh cannot restore a signed-out account or overwrite a newly signed-in account.

Two application safeguards close the stalled-operation gap:

1. `auth-fetch.ts` bounds each request to this project's `/auth/v1/` endpoints to **10 seconds**, including reading the JSON response body. It aborts the underlying request and settles even if a transport ignores cancellation; a late response cannot reach the SDK. It preserves HTTP status/headers/errors, honors caller cancellation and never reflects native error details. PostgREST/favourites requests pass through unchanged. It adds **no retries**.
2. `observeAuth` bounds initial restoration to **15 seconds**, then exposes the existing safe error/Retry screen without deleting persistence. A late restore result cannot overwrite the timeout or a newer auth event. A subsequent successful sign-in/refresh event can recover. Native refresh starts only with a session and an active app, stops on sign-out/background/restoration error/cleanup, and serializes effect cleanup across retries. Repeated active events cannot restart the immediate refresh tick.

Supabase's existing policy remains in control: a **30-second refresh retry budget**, exponential delays of 200, 400, 800 ms and onward, a **60-second same-token failure cooldown**, and a 30-second auto-refresh tick. With immediate network failures, the regression fixture observes eight attempts over 25.4 seconds, then cooldown. A final request can extend beyond the retry budget, but is bounded by the 10-second transport deadline. An in-flight SDK retry cycle is not canceled merely by stopping its interval or showing the startup error. The UI deadline and SDK single-flight prevent that cycle from indefinitely gating startup or multiplying on Retry.

Network failures preserve secure persistence. Retry during the SDK cooldown may return the same recoverable error without a new request. An already displayed signed-in screen is not replaced just because a background refresh failed; server authorization and the existing favourites session checks remain in force. Genuine invalid-session errors retain the SDK's invalidation behavior. The update does not make an unavailable network reachable and does not suppress all legitimate SDK connectivity warnings.

## Validation

| Check | Result |
| --- | --- |
| `npm test` | **123 passed, 0 failed, 0 skipped**: 104 existing + 19 new regressions |
| `npx tsc --noEmit` | **Passed** |
| `npx expo install --check` | **Passed**, dependencies up to date |
| `npx expo export --platform ios --platform android --output-dir .expo/runtime-warning-export` | **Passed**, both Hermes bundles |
| `git diff --check` | **Passed** |
| Native iPhone/Android runtime, live login/Google, hosted RLS | **Not tested in this task** |

New tests cover production client options, legacy contention reproduction, request/body deadlines, aborts, sanitized transport errors, HTTP error preservation, unchanged favourites transport, restore timeout, foreground deduplication, effect cleanup, refresh single-flight, account/sign-out races, bounded retry backoff, cooldown and expired-session persistence. Router tests exercise the installed SDK's anchor reader and navigation-state seeding with the actual layout exports; native rendering is mocked. Existing protected-route, Google callback, secure storage, account-isolation/RLS and map tests still pass.

Metro emitted only the previously observed `NO_COLOR`/`FORCE_COLOR` terminal-formatting warnings during export. The prior dependency audit's three moderate fingerprint/minimatch entries are not addressed by these source changes; no new security-audit claim is made here.

## Phone checks still required

1. Fully reload RIDE after `npx expo start --clear` to discard old development-time clients and rebundle the current environment. Confirm the lock and Router deprecation warnings disappear. Do not clear SecureStore or disable confirmation as a workaround.
2. Verify email login, app restart/session restoration, sign-out and two-account Saved isolation. Exercise rapid background/foreground transitions and confirm no repeated immediate refresh activity.
3. If hostname failure recurs, compare Wi-Fi and cellular, and note VPN/DNS filtering and the time of failure. Open the configured project's HTTPS `/auth/v1/health` URL in the phone browser **without a key**: an HTTP error response still proves reachability; a hostname-resolution error does not. Compare the project URL privately with Supabase Dashboard → Connect, and check project status. Do not paste keys, session logs or callback URLs into bug reports.
4. With a session needing refresh, test offline/stalled networking: startup must offer Retry within roughly 15 seconds of JS execution; stored credentials must survive; reconnect and allow the SDK cooldown before retrying. Do not change the device clock or production token lifetime just to manufacture expiry. Background refresh failure must leave map/tab gestures responsive.
5. Open Explore and Saved detail links and verify Back returns to the correct list. Check account/tab Back behavior, Bike/Dock, Map/List, station selection, directions and bookmarks.
6. Google and native email callbacks still require a configured development build; verify success/cancel/error there using [AUTH_SETUP.md](AUTH_SETUP.md). Expo Go remains for email/password and normal app smoke tests. Native modules were not changed by this runtime fix; the preceding dependency maintenance still requires an appropriate rebuilt development client.

## Files changed in this task

- Auth: `src/auth/client.ts`, `src/auth/lifecycle.ts`, new `src/auth/auth-fetch.ts`.
- Routing: `src/app/(tabs)/_layout.tsx`, `src/app/(tabs)/(explore)/_layout.tsx`, `src/app/(tabs)/(saved)/_layout.tsx`.
- Tests: `tests/auth.test.cjs`, new `tests/auth-runtime.test.cjs`, new `tests/router-anchors.test.cjs`.
- Documentation: `PLAN.md`, `USERFLOW.md`, `CHECKLIST.md`, `README.md`, new `docs/RUNTIME_WARNINGS.md`.

The pre-existing changes to `package.json`, `package-lock.json`, `docs/LESSON08_QA.md` and `docs/SDK58_DEPENDENCY_AUDIT.md` belong to the preceding dependency task. No commit, push, native build or remote settings/SQL change was made. Suggested commit after review: `fix: migrate auth coordination and Router anchors`.
