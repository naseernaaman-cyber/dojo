// Base locale (IndexedDB via Dexie), schéma versionné. 100 % sur le téléphone, aucun serveur.
import Dexie, { type Table } from 'dexie';
import type { Cat } from './foods';
import type { ExLine, SessionKey } from './program';
import { mondayOf, today } from './dates';
import type { CustomEx } from './catalog';

export type Settings = { start: string; kcal: number; prot: number };
export type Weight = { date: string; kg: number };
export type Steps = { date: string; steps: number };
export type FoodRow = { id: string; name: string; portion: string; kcal: number; prot: number; cat: Cat; custom?: boolean };
export type MealItem = { id?: number; date: string; foodId: string; name: string; portion: string; kcal: number; prot: number; qty: number; ghee: number; at: number };
export type SetLog = { kg: number; reps: number };
export type Session = { id?: number; date: string; key: SessionKey | 'C'; week: number; minutes: number; exercises: Record<string, SetLog[]>; note?: string };
export type Cardio = { id?: number; date: string; machine: 'Vélo' | 'Rameur'; minutes: number };
export type VideoLink = { exerciseKey: string; url: string };

export type LiveSet = { kg: number; reps: number; done: boolean };
export type LiveEx = { id: string; alt: boolean; x: ExLine; sets: LiveSet[]; orig?: string };
/** Séance en cours, persistée à chaque modification pour survivre à une fermeture */
export type LiveSession = {
  key: SessionKey | 'C'; week: number; date: string; t0: number; idx: number; ex: LiveEx[];
  cardio: { machine: 'Vélo' | 'Rameur'; minutes: number; done: number };
};
/** Chrono de repos : on ne stocke que l'horodatage de fin, jamais un compteur */
export type Rest = { end: number; total: number; paused: boolean; left: number; mini: boolean; label: string; mode: 'rest' | 'cardio'; quote: string; done?: boolean };

type KV = { key: string; value: unknown };

class SportDB extends Dexie {
  kv!: Table<KV, string>;
  weights!: Table<Weight, string>;
  steps!: Table<Steps, string>;
  foods!: Table<FoodRow, string>;
  meals!: Table<MealItem, number>;
  sessions!: Table<Session, number>;
  cardio!: Table<Cardio, number>;
  videos!: Table<VideoLink, string>;
  customEx!: Table<CustomEx, string>;
  constructor() {
    super('app-sport');
    this.version(1).stores({
      kv: 'key',
      weights: 'date',
      steps: 'date',
      foods: 'id, cat',
      meals: '++id, date, foodId',
      sessions: '++id, date, key',
      cardio: '++id, date',
      videos: 'exerciseKey'
    });
    // v2 : exercices perso
    this.version(2).stores({ customEx: 'id' });
  }
}
export const db = new SportDB();

export const DEFAULT_SETTINGS: Settings = { start: mondayOf(today()), kcal: 2150, prot: 165 };

export async function getKV<T>(key: string, fallback: T): Promise<T> {
  const row = await db.kv.get(key);
  return row ? (row.value as T) : fallback;
}
export const setKV = (key: string, value: unknown) => db.kv.put({ key, value });
export const delKV = (key: string) => db.kv.delete(key);

/* ---------- export / import JSON (sauvegarde complète) ---------- */
const TABLES = ['kv', 'weights', 'steps', 'foods', 'meals', 'sessions', 'cardio', 'videos', 'customEx'] as const;

export async function exportAll() {
  const out: Record<string, unknown> = { app: 'app-sport', version: 1, exportedAt: new Date().toISOString() };
  for (const t of TABLES) out[t] = await db.table(t).toArray();
  await setKV('lastExport', today());
  return out;
}
export async function downloadExport() {
  const data = await exportAll();
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'app-sport-' + today() + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export async function importAll(json: string) {
  const data = JSON.parse(json);
  if (data.app !== 'app-sport') throw new Error("Ce fichier n'est pas une sauvegarde de l'app.");
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) {
      await db.table(t).clear();
      if (Array.isArray(data[t])) await db.table(t).bulkPut(data[t]);
    }
  });
}
