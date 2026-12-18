// Programme validé (repris tel quel du prototype : EX, P, W1, WN).
import { addD, daysBetween, dIdx } from './dates';

export type ExInfo = { n: string; m: string; c: string; a: string; t?: 1; g?: string; p?: string; custom?: boolean };
export const EX: Record<string, ExInfo> = {
  presse: { n: 'Presse à cuisses', m: 'Quadriceps · fessiers', c: "Pieds largeur d'épaules, descends à 90°, ne verrouille jamais les genoux en haut.", a: 'Fentes bulgares' },
  chest: { n: 'Chest press machine', m: 'Pectoraux · triceps', c: 'Omoplates serrées contre le dossier, pousse sans verrouiller les coudes, retour en 2 s.', a: 'Développé couché barre' },
  tirv: { n: 'Tirage vertical prise large', m: 'Grand dorsal', c: 'Barre vers le haut de la poitrine, coudes vers les hanches. Jamais derrière la nuque.', a: 'Tractions assistées' },
  legcurl: { n: 'Leg curl', m: 'Ischio-jambiers', c: 'Hanches collées au banc, 1 s de contraction, descente en 3 s.', a: 'Soulevé de terre jambes tendues' },
  elev: { n: 'Élévations latérales poulie', m: 'Deltoïdes latéraux', c: "Monte jusqu'à l'horizontale, pas plus. Si les trapèzes montent, c'est trop lourd.", a: 'Machine élévations latérales' },
  gainage: { n: 'Gainage', m: 'Sangle abdominale', c: 'Corps aligné, fesses serrées, respire normalement. Les reps = secondes.', a: 'Relevé de jambes suspendu', t: 1 },
  hack: { n: 'Hack squat', m: 'Quadriceps · fessiers', c: "Dos plaqué, descente contrôlée en 2 s, genoux dans l'axe des pieds.", a: 'Squat à la Smith' },
  incl: { n: 'Développé incliné haltères', m: 'Haut des pectoraux', c: 'Banc à 30°, coudes à 45° du buste, descente en 2 s.', a: 'Incliné à la Smith' },
  rowiso: { n: 'Rowing iso-latéral', m: 'Dos · rhomboïdes', c: "Poitrine contre l'appui, coudes vers les hanches, serre les omoplates 1 s.", a: 'Rowing haltère poitrine appuyée' },
  hipt: { n: 'Hip thrust barre', m: 'Fessiers', c: "Menton rentré, monte jusqu'à l'alignement genoux-hanches-épaules, serre 1 s.", a: 'Abducteur machine' },
  devh: { n: 'Développé haltères assis', m: 'Épaules · triceps', c: 'Dossier presque droit, abdos engagés, ne creuse pas le bas du dos.', a: 'Shoulder press machine' },
  roue: { n: 'Roue abdominale', m: 'Abdos profonds', c: "À genoux, dos plat. N'avance que tant que le bas du dos ne se creuse pas.", a: 'Crunch machine' },
  bench: { n: 'Développé couché barre', m: 'Pectoraux · triceps', c: 'Pieds ancrés, omoplates serrées, barre au bas des pecs, coudes à 45°.', a: 'Chest press iso-latéral' },
  rowbar: { n: 'Rowing barre penché', m: 'Dos complet', c: 'Buste à 45°, dos neutre, tire la barre vers le nombril.', a: 'Rowing T-bar' },
  ez: { n: 'Curl barre EZ', m: 'Biceps', c: 'Coudes fixes, descente en 3 s, aucun élan.', a: 'Curl incliné haltères' },
  tric: { n: 'Extension triceps corde', m: 'Triceps', c: 'Coudes collés au corps, écarte la corde en bas.', a: 'Extension barre droite' },
  squat: { n: 'Squat barre', m: 'Quadriceps · fessiers', c: "Gainage avant de descendre, cuisses parallèles, genoux dans l'axe des pieds.", a: 'Hack squat' },
  rdl: { n: 'Soulevé de terre jambes tendues', m: 'Ischios · fessiers', c: 'Genoux légèrement fléchis, pousse les hanches en arrière, barre contre les cuisses.', a: 'Leg curl' },
  mollp: { n: 'Mollets à la presse', m: 'Mollets', c: 'Amplitude complète, 1 s en haut, aucun rebond en bas.', a: 'Mollets debout machine' },
  ecart: { n: 'Écarté à la poulie', m: 'Pectoraux', c: 'Coudes légèrement fléchis, rapproche les mains en arc, 1 s de contraction.', a: 'Pec deck' },
  pullo: { n: 'Pull-over poulie bras tendus', m: 'Grand dorsal', c: 'Bras presque tendus, ramène la barre aux cuisses en contractant le dos.', a: 'Pull-over haltère' },
  face: { n: 'Face pull corde', m: "Arrière d'épaules", c: 'Poulie à hauteur des yeux, tire vers le visage en écartant la corde.', a: 'Oiseau penché haltères' },
  mart: { n: 'Curl marteau', m: 'Biceps · avant-bras', c: 'Prise neutre, pouces vers le haut, coudes fixes.', a: 'Curl corde poulie' },
  nuque: { n: 'Extension nuque poulie', m: 'Triceps (chef long)', c: 'Dos à la poulie, coudes près de la tête, étire bien en bas.', a: 'Dips machine' },
  legext: { n: 'Leg extension', m: 'Quadriceps', c: '1 s de contraction en haut, descente lente.', a: 'Fentes marchées' },
  molld: { n: 'Mollets debout machine', m: 'Mollets', c: 'Talons bien bas, monte au maximum, 1 s en haut.', a: 'Mollets à la presse' },
  releve: { n: 'Relevé de jambes suspendu', m: 'Abdos bas', c: 'Sans balancer, enroule le bassin en haut.', a: 'Gainage' }
};

/** [id, séries, reps min, reps max, repos s] */
/** [id, séries, reps min, reps max, repos s, superset avec le suivant] */
export type ExLine = [string, number, number, number, number, 1?];
export type SessionKey = 'FBA' | 'FBB' | 'HA' | 'BA' | 'HB' | 'BB';
export const P: Record<SessionKey, { n: string; x: ExLine[] }> = {
  FBA: { n: 'Full body A', x: [['presse', 2, 12, 12, 90], ['chest', 2, 12, 12, 90], ['tirv', 2, 12, 12, 90], ['legcurl', 2, 12, 12, 75], ['elev', 2, 15, 15, 60], ['gainage', 2, 30, 30, 45]] },
  FBB: { n: 'Full body B', x: [['hack', 2, 12, 12, 90], ['incl', 2, 12, 12, 90], ['rowiso', 2, 12, 12, 90], ['hipt', 2, 12, 12, 90], ['devh', 2, 12, 12, 90], ['roue', 2, 8, 8, 60]] },
  HA: { n: 'Haut A', x: [['bench', 3, 6, 8, 150], ['rowapp', 3, 8, 10, 120], ['devh', 3, 8, 10, 120], ['tirv', 3, 10, 12, 90], ['elev', 3, 12, 15, 60], ['ez', 2, 10, 12, 60, 1], ['tric', 2, 12, 15, 60]] },
  BA: { n: 'Bas A', x: [['squat', 3, 6, 8, 180], ['rdl', 3, 8, 10, 150], ['presse', 3, 10, 12, 120], ['legcurl', 3, 10, 12, 75], ['mollp', 3, 12, 15, 60], ['roue', 3, 8, 12, 60]] },
  HB: { n: 'Haut B', x: [['incl', 3, 8, 10, 120], ['rowiso', 3, 10, 12, 90], ['ecart', 3, 12, 15, 60], ['pullo', 3, 12, 15, 60], ['face', 3, 15, 15, 60], ['elev', 2, 15, 15, 60], ['mart', 2, 12, 12, 60, 1], ['nuque', 2, 12, 12, 60]] },
  BB: { n: 'Bas B', x: [['hipt', 3, 8, 12, 120], ['presse', 3, 12, 15, 90], ['legext', 3, 12, 15, 75], ['legcurl', 3, 12, 12, 75], ['molld', 3, 12, 15, 60], ['releve', 3, 10, 12, 60]] }
};

export type PlanItem = { k: SessionKey | 'C' | 'W' | 'R'; m?: number; o?: 1 };
export const W1: PlanItem[] = [{ k: 'FBA' }, { k: 'C', m: 30 }, { k: 'W' }, { k: 'FBB' }, { k: 'FBA', o: 1 }, { k: 'C', m: 30 }, { k: 'R' }];
export const WN: PlanItem[] = [{ k: 'HA' }, { k: 'BA' }, { k: 'C', m: 40 }, { k: 'HB' }, { k: 'BB' }, { k: 'W' }, { k: 'R' }];

export const ARC = ['Prologue', 'Remise à zéro', 'Les fondations', 'Les fondations', 'Le bilan', "L'intensification", "L'intensification", "L'intensification", 'La relâche'];
export const RIR = ['', 'Garde 3 à 4 reps en réserve', 'Garde 2 à 3 reps en réserve', 'Garde 2 à 3 reps en réserve', 'Bilan mi-parcours · 2 à 3 reps en réserve', 'Garde 1 à 2 reps en réserve', 'Garde 1 à 2 reps en réserve', 'Garde 1 à 2 reps en réserve', 'Semaine allégée · une série en moins, 3 reps en réserve'];
export const QUOTES = ["Respire. La prochaine série t'appartient.", 'Un chapitre à la fois.', "Le gras n'aime pas la régularité.", 'Encore une série. Propre.', 'Bois une gorgée, reviens plus fort.', "La forme d'abord, la charge ensuite.", 'Chaque rep écrit la suite.', "Les jambes tremblent ? C'est l'entraînement qui parle."];

export const isMuscu = (k: string): k is SessionKey => k in P;
/** Semaine du programme : 0 avant le début (Prologue), puis 1 à 8 */
export function weekOf(d: string, start: string) {
  const diff = daysBetween(start, d);
  return diff < 0 ? 0 : Math.min(8, Math.floor(diff / 7) + 1);
}
/** S4+ : cardio du mercredi à 45 min */
export const planW = (w: number): PlanItem[] => (w <= 1 ? W1 : w >= 4 ? WN.map((it) => (it.k === 'C' ? { ...it, m: 45 } : it)) : WN);
/** Cardio de fin de séance : 20 min en S1-S3, 25 min ensuite */
export const cardioAfter = (w: number) => (w >= 4 ? 25 : 20);
/** Fractionné vélo optionnel le mercredi en S5-S7 */
export const hiitOk = (w: number) => w >= 5 && w <= 7;
export const HIIT_TXT = 'Option fractionné vélo : 10 min tranquille, 8 × (30 s fort / 90 s facile), 10 min tranquille.';
export const WARMUP = 'Échauffement : 5 min de vélo, mobilité (épaules ou hanches), puis montée en charge 50 % × 7, 70 % × 3, 90 % × 1.';
export const planFor = (d: string, start: string) => planW(Math.max(1, weekOf(d, start)))[dIdx(d)];
export function itName(it: PlanItem) {
  if (isMuscu(it.k)) return P[it.k].n + (it.o ? ' (optionnelle)' : '');
  return it.k === 'C' ? 'Cardio ' + it.m + ' min' : it.k === 'W' ? 'Marche active' : 'Repos complet';
}
export const stepGoal = (w: number) => (w <= 2 ? 7000 : 10000);
export const estMin = (k: SessionKey) => Math.round(P[k].x.reduce((a, x) => a + x[1] * (45 + x[4]), 0) / 60) + 8 + 20;
export const setsFor = (x: ExLine, week: number) => (week === 8 ? Math.max(2, x[1] - 1) : x[1]);
export const weekDates = (start: string, w: number) => Array.from({ length: 7 }, (_, i) => addD(start, (w - 1) * 7 + i));
export const exKey = (id: string, alt: boolean) => (alt ? id + '~alt' : id);
export const exName = (id: string, alt: boolean) => (alt ? EX[id].a : EX[id].n);
export const videoSearch = (name: string) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(name + ' exécution shorts');

/** Remplacements permanents dans le programme : « FBA:2 » → id du nouvel exercice */
export type Swaps = Record<string, string>;
/** Lignes de la séance pour la semaine : remplacements, puis 8-10 reps au lieu de 6-8 en S2-S4 (reprise des tendons) */
export const linesFor = (k: SessionKey, swaps: Swaps = {}, week = 0): ExLine[] =>
  P[k].x.map((x, i) => {
    const id = swaps[k + ':' + i] && EX[swaps[k + ':' + i]] ? swaps[k + ':' + i] : x[0];
    const soft = week >= 2 && week <= 4 && x[2] === 6 && x[3] === 8;
    const l: ExLine = [id, x[1], soft ? 8 : x[2], soft ? 10 : x[3], x[4]];
    if (x[5]) l.push(1);
    return l;
  });
