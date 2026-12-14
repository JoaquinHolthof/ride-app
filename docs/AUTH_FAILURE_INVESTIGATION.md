# RIDE — iPhone email login investigation

Date: **14 December 2026** (Europe/Brussels). User observation: Expo Go opens; immediately after tapping Log In, the form displays “Authentication did not complete. Check your connection and try again.” Physical iPhone execution was not observed directly in this investigation.

## Confirmed blocker

The configured Supabase project hostname currently returns **NXDOMAIN** from both **Google Public DNS** and **Cloudflare DNS**, independently queried over HTTPS. The workstation OS lookup returns **ENOTFOUND**. Direct Auth HTTPS requests fail before an HTTP response or credential validation, including a request without the app transport wrapper. Supabase website and CityBikes DNS resolve, and the CityBikes HTTPS control returns **200**.

This establishes an external hostname-resolution blocker for the configured backend. It matches the reported immediate failure. It does not establish whether the underlying project is paused, deleted, incorrectly referenced or affected by a Supabase DNS provisioning issue. No connected project-management/log access was available; dashboard status and a private comparison of its Project URL are still required. Do not treat the older 3 December health result as current evidence.

Supabase documents incorrect project references, paused/deleted projects and network DNS failures as causes of NXDOMAIN: [official troubleshooting guidance](https://supabase.com/kb/troubleshooting/nxdomain-error-connecting-to-a-supabase-project). Two independent public DNS failures make a phone-only resolver issue an inadequate explanation for the current result. The request does not reach TLS negotiation, so the recent TLS cipher retirement does not explain this DNS result.

## Configuration and request evidence

No key, password, token, session, raw environment value or request body was printed.

| Check | Result |
| --- | --- |
| Expo environment files found | `.env.local`; no `.env`, `.env.development` or `.env.development.local` |
| URL/key presence and `authConfig` validation | Pass; HTTPS project URL and publishable-key format, neither has outer whitespace |
| Hostname structure | Standard 20-letter project reference under `.supabase.co` |
| Key acceptance by Supabase | **Not verifiable while the hostname does not resolve**; correct format does not prove that the key belongs to the project or is still active |
| OS DNS for configured hostname | `ENOTFOUND`, approximately 30 ms in the initial check; repeated lookup also fails |
| Google DNS over HTTPS | HTTP 200; DNS status **3 (NXDOMAIN)**, no answers |
| Cloudflare DNS over HTTPS | HTTP 200; DNS status **3 (NXDOMAIN)**, no answers |
| Direct `/auth/v1/health` with configured publishable key | Fetch fails with `ENOTFOUND`, approximately 33 ms; no HTTP status |
| `/auth/v1/settings` through RIDE's auth transport | Immediate sanitized transport failure, approximately 9 ms |
| Direct `/auth/v1/settings` without a key | `ENOTFOUND`, approximately 2 ms; key-independent failure |
| Control checks | OS DNS for `supabase.com` and `api.citybik.es` succeeds; CityBikes HTTPS returns 200 |

Only read-only health/settings and DNS requests were made. No real user login, account creation, credential rotation, remote settings change or SQL was performed.

## Auth code and error distinctions

`src/auth/client.ts` reads explicit Expo public environment properties, creates one Supabase client, uses the serialized native SecureStore adapter, retains PKCE and disables automatic URL-session parsing. The provider owns native foreground refresh. `submitCredentials` trims email only and calls `signInWithPassword` directly for login; PKCE setup and signup redirects do not gate password login.

`createAuthFetch` bounds Auth requests and body delivery to **10 seconds**, sanitizes native failures and leaves favourites transport untouched. Supabase converts a thrown fetch failure into `AuthRetryableFetchError` with status **0**, not `invalid_credentials`. `authError` maps that to the reported generic message. It also uses that fallback for other unclassified errors, so the wording alone cannot diagnose DNS.

| Failure | Distinguishing evidence | Current RIDE behaviour |
| --- | --- | --- |
| Invalid credentials | Auth responds with HTTP 400 / `invalid_credentials` | “Email or password is incorrect. Please try again.” |
| Email not confirmed | Auth returns `email_not_confirmed` | Explicit confirmation guidance |
| DNS/network failure | Fetch fails before an HTTP response; SDK status 0 | Reported generic connection message; current DNS failure is reproduced outside the SDK |
| Request timeout | Deadline reached after approximately 10 seconds | Same generic connection message; immediate reported failure is not evidence that this deadline fired |
| Session restoration failure | `getSession`/secure storage fails, or the 15-second restoration deadline expires | Separate startup error: “Could not restore your session…” with Retry; protected routes remain blocked |

The user reaches the login form and reports failure only after submission, which identifies the credential-submission UI path rather than the separate startup restoration screen. No user's actual password correctness or on-device stored session was tested.

## Lockless regression investigation

Installed Supabase JS/Auth is **2.119.2**. Its bundled [lockless migration guidance](https://github.com/supabase/supabase-js/blob/master/packages/core/auth-js/migrations/lockless-coordination.md) confirms the default path coordinates refresh without a mutex; explicit `processLock` is deprecated. SecureStore chunk operations remain separately serialized in RIDE. Provider auth-state callbacks publish state without awaiting another auth operation.

An isolated eight-case comparison used the installed SDK, the production auth-fetch and secure-storage adapters, and the installed `whatwg-fetch` Response/Headers implementation used by React Native. With both lockless coordination and legacy `processLock`:

- Successful fixture login made one request and persisted the session.
- HTTP 400 fixture login retained `invalid_credentials` and the specific incorrect-password message.
- Immediate network failure made one request and returned `AuthRetryableFetchError`, status 0, and the reported generic message.
- A stalled fixture request hit a shortened **40 ms test deadline** and returned the same retryable error. The production deadline remains **10,000 ms**.

These are local fixtures, not a physical Hermes/iPhone or hosted-login test. Existing regressions also pass for refresh single-flight, late refresh versus sign-out/account switch, retry backoff/cooldown, secure persistence, expired-session network recovery and restoration deadlines. No lockless regression was reproduced. Restoring `processLock` cannot repair the independently reproduced DNS failure.

## Validation and changes

- `npm test`: **127 passed, 0 failed**.
- `npm run lint`: **passed**, no findings.
- `npx tsc --noEmit`: **passed**.
- `npx expo install --check`: first attempt failed with an external `ETIMEDOUT`; one retry **passed**, “Dependencies are up to date”. No package changes.
- Eight-case local SDK/React Native fetch-polyfill comparison: **passed**.

Only this investigation report was added. No confirmed application defect warranted a source change. Existing auth, map, Saved, navigation, branding edits, environment values and dependencies were preserved. No commit or push. If committing this report separately after review, suggested message: `docs: record Supabase DNS login failure investigation`.

## Exact owner/iPhone retest

1. In Supabase Dashboard, open the intended RIDE project. Compare its Project URL privately with `EXPO_PUBLIC_SUPABASE_URL` in `.env.local`, and verify that the configured publishable key belongs to it without sharing the key. If the project is **Paused**, resume that same project and wait until it is ready. If its URL matches and it is Healthy but the hostname still returns NXDOMAIN, contact Supabase support with the hostname and both public DNS results. Do not reset user passwords or replace credentials just to work around DNS.
2. On the iPhone, open the project's base URL followed by `/auth/v1/health` in Safari **without adding a key**. An HTTP response (including a missing-key 401) proves DNS/HTTPS reachability; “server cannot be found” means the blocker remains. This is a reachability check, not a successful authenticated health check. Compare Wi-Fi and cellular if the phone still fails after the public hostname resolves.
3. Stop the project's existing Metro process with Ctrl+C. From the RIDE directory run `npx expo start --clear`, then scan the new QR code and fully reload RIDE in Expo Go. Keep the phone on the Metro-accessible network for this step; use the existing tunnel workflow if LAN access is unavailable. No native rebuild is required for this investigation because no app code/config changed.
4. Enter the existing confirmed email and password once. Expect Explore. If the response instead says the email/password is incorrect, the request now reached Auth and the credentials need checking; if it says confirm email, follow that guidance. Record exact wording, approximate elapsed time and network if the generic error remains. Do not share passwords or token-bearing logs.
5. Check Map/List, Bike/Dock, station detail and Saved. Force-close/reopen RIDE and verify session restoration; background/foreground it, then sign out via Account and log in again. Check Saved still belongs to the same account. Existing native icon/splash sign-off remains a separate preview/release-build task.

Pending: dashboard status/URL comparison, successful live key acceptance after DNS recovery, real email login and iPhone session/navigation/Saved retest. No claim that the external outage or physical-device login has been fixed.
