/* =============================================================================
 * storage.js — Local, private persistence for sessions.
 *
 * Everything lives in localStorage on the user's own device. No accounts, no
 * network, nothing leaves the browser. A session is keyed by its calendar day
 * so re-opening the app on the same day continues the same entry rather than
 * creating duplicates.
 * ========================================================================== */

const MC_KEY = "metacog.sessions.v1";

/* Local calendar day as YYYY-MM-DD (not UTC, so "today" matches the user). */
function dayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function loadAll() {
  try {
    const raw = localStorage.getItem(MC_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveAll(map) {
  try {
    localStorage.setItem(MC_KEY, JSON.stringify(map));
    return true;
  } catch {
    return false; // storage full or blocked (e.g. private mode) — fail quietly
  }
}

function getSession(day = dayKey()) {
  return loadAll()[day] || null;
}

/* Merge a partial update into a day's session, stamping timestamps. */
function upsertSession(patch, day = dayKey()) {
  const all = loadAll();
  const existing = all[day] || { day, createdAt: Date.now() };
  all[day] = { ...existing, ...patch, day, updatedAt: Date.now() };
  saveAll(all);
  return all[day];
}

/* All sessions, newest first. */
function allSessions() {
  return Object.values(loadAll()).sort((a, b) => (a.day < b.day ? 1 : -1));
}

/* Count of distinct days with a completed session. */
function completedCount() {
  return allSessions().filter((s) => s.completedAt).length;
}

/* Current streak = consecutive days up to today (or yesterday) with a completed
 * session. A missed day breaks it; today not yet done doesn't break it. */
function currentStreak() {
  const done = new Set(allSessions().filter((s) => s.completedAt).map((s) => s.day));
  let streak = 0;
  const cursor = new Date();
  // If today isn't done yet, start counting from yesterday so the streak from
  // previous days still shows while today is in progress.
  if (!done.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (done.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function exportJSON() {
  return JSON.stringify(loadAll(), null, 2);
}

function clearAll() {
  try { localStorage.removeItem(MC_KEY); } catch { /* ignore */ }
}

window.MC_STORE = {
  dayKey, getSession, upsertSession, allSessions,
  completedCount, currentStreak, exportJSON, clearAll,
};
