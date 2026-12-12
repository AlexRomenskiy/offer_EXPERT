// U-Brand "5 free cases" landing at /ubrand (business-women event, Dec 12 2026).
// One place for the deadline and spot count. Form closes itself after the deadline,
// on the page and on the server (api/ubrand-apply.js reads the same moment).

export const CASES_SPOTS = 5;
export const CASES_DAYS = 15;
// Monday Dec 14, 2026, 12:00 PM Vancouver time (PST, UTC-8)
export const CASES_DEADLINE = '2026-12-14T12:00:00-08:00';
export const CASES_DEADLINE_LABEL = 'Monday, Dec 14 at 12:00 PM';
export const isCasesOpen = () => Date.now() < new Date(CASES_DEADLINE).getTime();

// Backup contact if the form can't send (answers are prefilled into an email).
export const CASES_FALLBACK_EMAIL = 'alex.romenskii@gmail.com';
