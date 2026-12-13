// U-Brand "3 free cases" landing at /ubrand (business-women event, Dec 12 2026).
// One place for the deadline and spot count. Form closes itself after the deadline,
// on the page and on the server (api/ubrand-apply.js reads the same moment).

export const CASES_SPOTS = 3;
export const CASES_DAYS = 15;
// Monday Dec 14, 2026, 12:00 PM Vancouver time (BC is on UTC-7 all year) = 19:00 UTC
export const CASES_DEADLINE = '2026-12-14T12:00:00-07:00';
export const CASES_DEADLINE_LABEL = 'Monday, Dec 14 at 12:00 PM';

// Visitors' device clocks can be off (e.g. a computer still on old BC time rules,
// moved by hand an hour ahead). Correct with the server's clock from the Date header.
let clockOffset = 0;
let synced = null;
export const nowMs = () => Date.now() + clockOffset;
export function syncClock() {
  if (synced) return synced;
  synced = fetch(`/ubrand/og-ubrand.jpg?t=${Date.now()}`, { method: 'HEAD', cache: 'no-store' })
    .then((r) => {
      const d = r.headers.get('date');
      const server = d ? new Date(d).getTime() : NaN;
      if (!Number.isNaN(server)) clockOffset = server - Date.now();
    })
    .catch(() => {});
  return synced;
}
export const isCasesOpen = () => nowMs() < new Date(CASES_DEADLINE).getTime();

// Backup contact if the form can't send (answers are prefilled into an email).
export const CASES_FALLBACK_EMAIL = 'alex.romenskii@gmail.com';
