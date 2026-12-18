// Règles métier : double progression, séance en cours, chrono, totaux.
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DEFAULT_SETTINGS, delKV, getKV, setKV, type LiveSession, type Rest, type Session, type Settings, type MealItem, type SetLog } from './db';
import { EX, QUOTES, cardioAfter, exKey, isMuscu, linesFor, setsFor, type ExLine, type PlanItem, type Swaps } from './program';
import { GHEE } from './foods';
import { fr } from './dates';

/* ---------- lecture réactive ---------- */
export const useSettings = () => useLiveQuery(() => getKV<Settings>('settings', DEFAULT_SETTINGS), [], DEFAULT_SETTINGS) as Settings;
export const useLive = () => useLiveQuery(() => getKV<LiveSession | null>('live', null), [], undefined);
export const useRest = () => useLiveQuery(() => getKV<Rest | null>('rest', null), [], null) as Rest | null;
export const saveSettings = (s: Settings) => setKV('settings', s);
export const useSwaps = () => useLiveQuery(() => getKV<Swaps>('swaps', {}), [], {}) as Swaps;
export async function setSwap(slot: string, id: string | null) {
  const s = await getKV<Swaps>('swaps', {});
  if (id) s[slot] = id; else delete s[slot];
  await setKV('swaps', s);
}

/* ---------- totaux du jour ---------- */
export const totals = (items: MealItem[]) => items.reduce((a, m) => {
  a.kcal += m.qty * m.kcal + m.ghee * GHEE; a.prot += m.qty * m.prot; return a;
}, { kcal: 0, prot: 0 });

/* ---------- double progression ---------- */
export type Suggestion = { kg: number; reps: number; up: boolean; text: string; strong: string };
export async function lastPerf(key: string): Promise<SetLog[] | null> {
  const all = await db.sessions.orderBy('date').reverse().toArray();
  for (const s of all) { const v = s.exercises[key]; if (v && v.length) return v; }
  return null;
}
export function suggestFrom(last: SetLog[] | null, x: ExLine, id: string): Suggestion {
  const [, , mn, mx] = x;
  const range = mn === mx ? String(mn) : mn + ' à ' + mx;
  if (!last) return { kg: 0, reps: mn, up: false, text: 'Première fois : ', strong: 'choisis une charge où tu finis ' + range + ' reps avec de la réserve.' };
  const top = Math.max(...last.map((s) => s.kg));
  const allTop = last.every((s) => s.reps >= mx);
  const prev = last.length + ' × ' + last.map((s) => s.reps).join('·') + (top ? ' à ' + fr(top, 1) + ' kg' : '');
  if (allTop && !EX[id].t) return { kg: top + 2.5, reps: mn, up: true, text: 'Dernière fois : ' + prev + '. ', strong: 'Passe à ' + fr(top + 2.5, 1) + ' kg, vise ' + mn + ' reps.' };
  const best = Math.max(...last.map((s) => s.reps));
  return { kg: top, reps: Math.min(mx, best + 1), up: false, text: 'Dernière fois : ' + prev + '. ', strong: 'Même charge, vise +1 rep.' };
}

/* ---------- séance en cours ---------- */
export async function startSession(it: PlanItem, week: number, date: string) {
  if (!isMuscu(it.k)) {
    const live: LiveSession = { key: 'C', week, date, t0: Date.now(), idx: 0, ex: [], cardio: { machine: 'Vélo', minutes: it.m || 30, done: 0 } };
    await setKV('live', live); return;
  }
  const ex = [];
  const swaps = await getKV<Swaps>('swaps', {});
  for (const x of linesFor(it.k, swaps, week)) {
    const sg = suggestFrom(await lastPerf(x[0]), x, x[0]);
    const n = setsFor(x, week);
    ex.push({ id: x[0], alt: false, x, sets: Array.from({ length: n }, () => ({ kg: sg.kg, reps: sg.reps, done: false })) });
  }
  const live: LiveSession = { key: it.k, week, date, t0: Date.now(), idx: 0, ex, cardio: { machine: 'Vélo', minutes: cardioAfter(week), done: 0 } };
  await setKV('live', live);
}
export const saveLive = (l: LiveSession) => setKV('live', l);

export async function finishSession(l: LiveSession) {
  const exercises: Record<string, SetLog[]> = {};
  for (const e of l.ex) {
    const done = e.sets.filter((s) => s.done).map((s) => ({ kg: s.kg, reps: s.reps }));
    if (done.length) exercises[exKey(e.id, e.alt)] = done;
  }
  const s: Session = { date: l.date, key: l.key, week: l.week, minutes: Math.round((Date.now() - l.t0) / 60000), exercises };
  await db.sessions.add(s);
  if (l.cardio.done > 0) await db.cardio.add({ date: l.date, machine: l.cardio.machine, minutes: l.cardio.done });
  await delKV('live'); await delKV('rest');
}
export const abandonSession = async () => { await delKV('live'); await delKV('rest'); };

/* ---------- chrono (repos ou cardio) ---------- */
export async function startRest(sec: number, label: string, mode: Rest['mode'] = 'rest') {
  const r: Rest = { end: Date.now() + sec * 1000, total: sec, paused: false, left: sec, mini: false, label, mode, quote: mode === 'cardio' ? 'Rythme où tu peux encore parler.' : QUOTES[Math.floor(Math.random() * QUOTES.length)] };
  await setKV('rest', r);
}
export const remaining = (r: Rest, now = Date.now()) => (r.paused ? r.left : Math.max(0, (r.end - now) / 1000));
export const saveRest = (r: Rest | null) => (r ? setKV('rest', r) : delKV('rest'));

/* ---------- divers ---------- */
export const vibrate = (p: number | number[]) => { try { navigator.vibrate?.(p); } catch { /* rien */ } };

/** Remplace l'exercice n°i de la séance en cours ; les séries non faites reprennent la suggestion du nouvel exercice */
export async function replaceEx(live: LiveSession, i: number, id: string, orig?: string) {
  const c: LiveSession = structuredClone(live);
  const e = c.ex[i];
  e.id = id; e.alt = false; e.orig = orig;
  const sg = suggestFrom(await lastPerf(id), e.x, id);
  e.sets.forEach((s) => { if (!s.done) { s.kg = sg.kg; s.reps = sg.reps; } });
  await saveLive(c);
}
