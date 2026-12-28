// Module: resilient screen loading
// Purpose: Keep the app standing when a screen's file cannot be fetched.
// Notes: Two things cause it. The connection blinked, so asking again is enough. Or a new version was published while the
//        app was open and the old file is gone, so the page has to start afresh. It does that at most once a minute.

const RELOADED_AT = 'ivrit-sheli-reloaded-at';
const ONCE_A_MINUTE = 60_000;

function mayReload(now: number): boolean {
  try {
    if (now - Number(window.sessionStorage.getItem(RELOADED_AT) ?? 0) < ONCE_A_MINUTE) return false;
    window.sessionStorage.setItem(RELOADED_AT, String(now));
    return true;
  } catch {
    return false; // Without storage there is no way to know it already happened, and a loop would be worse.
  }
}

export async function loadPart<T>(
  load: () => Promise<T>,
  { waitMs = 700, reload = () => window.location.reload() }: { waitMs?: number; reload?: () => void } = {},
): Promise<T> {
  try {
    return await load();
  } catch {
    await new Promise((resolve) => { window.setTimeout(resolve, waitMs); });
    try {
      return await load();
    } catch (reason) {
      if (navigator.onLine && mayReload(Date.now())) {
        reload();
        return new Promise<T>(() => { /* The page is leaving; keep the loading state until it does. */ });
      }
      throw reason;
    }
  }
}
