import type { Session, SupabaseClient } from '@supabase/supabase-js';

export type AuthState =
  | { status: 'loading'; session: null; error: null }
  | { status: 'ready'; session: Session | null; error: null }
  | { status: 'error'; session: null; error: string };
export const initialAuthState: AuthState = { status: 'loading', session: null, error: null };
export const authAccess = (state: AuthState) => ({
  protected: state.status === 'ready' && state.session !== null,
  public: state.status === 'ready' && state.session === null,
});
type Auth = Pick<SupabaseClient['auth'], 'getSession' | 'onAuthStateChange' | 'startAutoRefresh' | 'stopAutoRefresh'>;
interface Visibility {
  currentState: string | null | undefined;
  addEventListener(event: 'change', callback: (state: string) => void): { remove(): void };
}

export const AUTH_RESTORE_TIMEOUT_MS = 15_000;
// Shared by observers of the singleton: cleanup from an old effect must finish
// before a retry/remount starts refresh on the same client.
const refreshQueues = new WeakMap<Auth, Promise<void>>();

export function observeAuth(auth: Auth, publish: (state: AuthState) => void, visibility?: Visibility,
  restoreTimeoutMs = AUTH_RESTORE_TIMEOUT_MS) {
  let active = true;
  let revision = 0;
  let sessionReady = false;
  let foreground = visibility?.currentState === 'active';
  let refreshing: boolean | undefined;
  const refresh = () => {
    if (!visibility) return; // Web retains the SDK's visibility lifecycle.
    const work = (refreshQueues.get(auth) ?? Promise.resolve()).then(async () => {
      // Read the latest state at execution, not a queued foreground snapshot.
      const desired = active && foreground && sessionReady;
      if (desired === refreshing) return;
      if (desired) await auth.startAutoRefresh(); else await auth.stopAutoRefresh();
      refreshing = desired;
    }).catch(() => { refreshing = undefined; });
    refreshQueues.set(auth, work);
  };
  const failed = () => {
    clearTimeout(restoreTimer);
    if (!active) return;
    sessionReady = false;
    refresh();
    publish({ status: 'error', session: null,
      error: 'Could not restore your session. Check your connection, unlock your device and try again.' });
  };
  const ready = (session: Session | null) => {
    clearTimeout(restoreTimer);
    sessionReady = session !== null;
    refresh();
    publish({ status: 'ready', session, error: null });
  };
  const restoreRevision = revision;
  const restoreTimer = setTimeout(() => {
    if (!active || revision !== restoreRevision) return;
    revision++; // A late restore cannot overwrite the timeout or a newer auth event.
    failed();
  }, restoreTimeoutMs);
  const { data: { subscription } } = auth.onAuthStateChange((event, session) => {
    // getSession owns initial resolution/errors; SDK INITIAL_SESSION can mask a storage failure.
    if (!active || event === 'INITIAL_SESSION') return;
    revision++;
    ready(session);
  });
  void auth.getSession().then(({ data, error }) => {
    if (!active || revision !== restoreRevision) return;
    if (error) failed(); else ready(data.session);
  }).catch(() => { if (revision === restoreRevision) failed(); });
  const listener = visibility?.addEventListener('change', state => {
    foreground = state === 'active';
    refresh();
  });
  refresh();
  return () => {
    active = false;
    clearTimeout(restoreTimer);
    subscription.unsubscribe();
    listener?.remove();
    refresh();
  };
}
