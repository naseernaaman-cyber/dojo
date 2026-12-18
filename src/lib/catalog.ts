// Catalogue complet des exercices : ceux du programme, leurs alternatives et les autres mouvements courants en salle.
// Chaque exercice pointe vers l'animation la plus proche du moteur de pictogrammes (p).
import { EX, type ExInfo } from './program';

export type Grp = 'pec' | 'dos' | 'epa' | 'bras' | 'jamb' | 'fess' | 'moll' | 'abdo';
export const GRP: Record<Grp, string> = {
  pec: 'Pectoraux', dos: 'Dos', epa: 'Épaules', bras: 'Bras', jamb: 'Jambes', fess: 'Fessiers', moll: 'Mollets', abdo: 'Abdos'
};

/** Animations disponibles, avec un nom lisible (pour créer un exercice perso) */
export const ANIMS: [string, string][] = [
  ['squat', 'Squat'], ['hack', 'Hack squat'], ['legpress', 'Presse à cuisses'], ['legext', 'Leg extension'], ['legcurl', 'Leg curl'],
  ['rdl', 'Soulevé jambes tendues'], ['thrust', 'Hip thrust'], ['calf', 'Mollets debout'], ['calfpress', 'Mollets à la presse'],
  ['bench', 'Développé couché'], ['incline', 'Développé incliné'], ['cpress', 'Presse pectoraux (machine)'], ['fly', 'Écarté'],
  ['ohp', 'Développé épaules'], ['lat', 'Élévations latérales'], ['facepull', 'Tirage vers le visage'],
  ['pulldown', 'Tirage vertical'], ['row', 'Rowing assis'], ['bentrow', 'Rowing penché'], ['pullover', 'Pull-over'],
  ['curl', 'Curl biceps'], ['hcurl', 'Curl marteau'], ['pushdown', 'Extension triceps (vers le bas)'], ['ohext', 'Extension triceps (au-dessus de la tête)'],
  ['plank', 'Gainage'], ['wheel', 'Roue / crunch'], ['legraise', 'Relevé de jambes']
];

// groupe et animation des 27 exercices du programme
const BASE: Record<string, [Grp, string]> = {
  presse: ['jamb', 'legpress'], chest: ['pec', 'cpress'], tirv: ['dos', 'pulldown'], legcurl: ['jamb', 'legcurl'], elev: ['epa', 'lat'],
  gainage: ['abdo', 'plank'], hack: ['jamb', 'hack'], incl: ['pec', 'incline'], rowiso: ['dos', 'row'], hipt: ['fess', 'thrust'],
  devh: ['epa', 'ohp'], roue: ['abdo', 'wheel'], bench: ['pec', 'bench'], rowbar: ['dos', 'bentrow'], ez: ['bras', 'curl'],
  tric: ['bras', 'pushdown'], squat: ['jamb', 'squat'], rdl: ['jamb', 'rdl'], mollp: ['moll', 'calfpress'], ecart: ['pec', 'fly'],
  pullo: ['dos', 'pullover'], face: ['epa', 'facepull'], mart: ['bras', 'hcurl'], nuque: ['bras', 'ohext'], legext: ['jamb', 'legext'],
  molld: ['moll', 'calf'], releve: ['abdo', 'legraise']
};
for (const id in BASE) { EX[id].g = BASE[id][0]; EX[id].p = BASE[id][1]; }

// [id, nom, muscles, consigne, groupe, animation, alternative, en secondes]
const MORE: [string, string, string, string, Grp, string, string, 1?][] = [
  // Pectoraux
  ['dchalt', 'Développé couché haltères', 'Pectoraux · triceps', 'Omoplates serrées, descends les haltères au niveau de la poitrine, coudes à 45°.', 'pec', 'bench', 'Développé couché barre'],
  ['chestiso', 'Chest press iso-latéral', 'Pectoraux · triceps', 'Dos plaqué, pousse un bras ou les deux, retour lent en 2 s.', 'pec', 'cpress', 'Chest press machine'],
  ['inclsmith', 'Incliné à la Smith', 'Haut des pectoraux', 'Banc à 30°, barre vers le haut des pecs, coudes sous la barre.', 'pec', 'incline', 'Développé incliné haltères'],
  ['inclm', 'Développé incliné machine', 'Haut des pectoraux', 'Poignées à hauteur de poitrine, pousse vers le haut et l\'avant, sans verrouiller.', 'pec', 'incline', 'Développé incliné haltères'],
  ['decl', 'Développé décliné', 'Bas des pectoraux', 'Jambes bloquées, barre vers le bas des pecs, descente contrôlée.', 'pec', 'bench', 'Dips assistés'],
  ['pecdeck', 'Pec deck', 'Pectoraux', 'Coudes légèrement fléchis, rapproche les bras en arc, 1 s de contraction.', 'pec', 'fly', 'Écarté à la poulie'],
  ['ecarth', 'Écarté haltères couché', 'Pectoraux', 'Bras presque tendus, ouvre jusqu\'à l\'étirement sans douleur à l\'épaule.', 'pec', 'fly', 'Pec deck'],
  ['crossh', 'Crossover poulie haute', 'Bas des pectoraux', 'Buste penché, ramène les mains vers le bas devant les hanches.', 'pec', 'fly', 'Écarté à la poulie'],
  ['pompes', 'Pompes', 'Pectoraux · triceps', 'Corps gainé, mains un peu plus larges que les épaules, poitrine près du sol.', 'pec', 'bench', 'Chest press machine'],
  ['dipsa', 'Dips assistés', 'Pectoraux · triceps', 'Buste légèrement penché, descends jusqu\'à 90° aux coudes, pas plus.', 'pec', 'pushdown', 'Dips machine'],
  // Dos
  ['tract', 'Tractions assistées', 'Grand dorsal · biceps', 'Poitrine vers la barre, coudes vers les hanches, descente complète et lente.', 'dos', 'pulldown', 'Tirage vertical prise large'],
  ['tirs', 'Tirage vertical prise serrée', 'Grand dorsal', 'Prise neutre, tire vers le haut du ventre, buste légèrement en arrière.', 'dos', 'pulldown', 'Tirage vertical prise large'],
  ['tirh', 'Tirage horizontal poulie', 'Dos · rhomboïdes', 'Dos droit, tire la poignée vers le nombril, serre les omoplates 1 s.', 'dos', 'row', 'Rowing iso-latéral'],
  ['rowh1', 'Rowing haltère un bras', 'Grand dorsal', 'Genou et main sur le banc, dos plat, tire l\'haltère vers la hanche.', 'dos', 'bentrow', 'Rowing barre penché'],
  ['tbar', 'Rowing T-bar', 'Dos complet', 'Buste à 45°, dos neutre, tire vers le bas de la poitrine.', 'dos', 'bentrow', 'Rowing barre penché'],
  ['rowapp', 'Rowing haltère poitrine appuyée', 'Dos · rhomboïdes', 'Poitrine sur un banc incliné, coudes vers les hanches, serre 1 s.', 'dos', 'row', 'Rowing iso-latéral'],
  ['pullh', 'Pull-over haltère', 'Grand dorsal', 'Bras presque tendus, descends derrière la tête puis ramène au-dessus de la poitrine.', 'dos', 'pullover', 'Pull-over poulie bras tendus'],
  ['sdt', 'Soulevé de terre', 'Dos · ischios · fessiers', 'Barre contre les tibias, dos neutre, pousse le sol avec les jambes.', 'dos', 'rdl', 'Soulevé de terre jambes tendues'],
  ['lomb', 'Extensions lombaires (banc 45°)', 'Lombaires · fessiers', 'Descends dos neutre, remonte jusqu\'à l\'alignement, pas au-delà.', 'dos', 'rdl', 'Soulevé de terre jambes tendues'],
  // Épaules
  ['shm', 'Shoulder press machine', 'Épaules · triceps', 'Dos contre le dossier, pousse vers le haut sans verrouiller les coudes.', 'epa', 'ohp', 'Développé haltères assis'],
  ['devmil', 'Développé militaire barre', 'Épaules · triceps', 'Debout, abdos et fessiers serrés, barre au-dessus de la tête en ligne droite.', 'epa', 'ohp', 'Développé haltères assis'],
  ['arnold', 'Développé Arnold', 'Épaules', 'Paumes vers toi en bas, tourne les poignets en poussant vers le haut.', 'epa', 'ohp', 'Développé haltères assis'],
  ['elevm', 'Machine élévations latérales', 'Deltoïdes latéraux', 'Coudes contre les coussins, monte jusqu\'à l\'horizontale.', 'epa', 'lat', 'Élévations latérales poulie'],
  ['elevh', 'Élévations latérales haltères', 'Deltoïdes latéraux', 'Coudes légèrement fléchis, monte jusqu\'à l\'horizontale, descente lente.', 'epa', 'lat', 'Élévations latérales poulie'],
  ['oiseau', 'Oiseau penché haltères', 'Arrière d\'épaules', 'Buste penché, ouvre les bras sur les côtés en serrant les omoplates.', 'epa', 'facepull', 'Face pull corde'],
  ['revdeck', 'Reverse pec deck', 'Arrière d\'épaules', 'Poitrine contre le dossier, ouvre les bras en arc, 1 s de contraction.', 'epa', 'facepull', 'Face pull corde'],
  // Bras
  ['curlh', 'Curl haltères', 'Biceps', 'Coudes fixes le long du corps, tourne la paume vers le haut en montant.', 'bras', 'curl', 'Curl barre EZ'],
  ['curli', 'Curl incliné haltères', 'Biceps', 'Banc à 45°, bras pendants, monte sans avancer les coudes.', 'bras', 'curl', 'Curl barre EZ'],
  ['curlp', 'Curl poulie basse', 'Biceps', 'Coudes fixes, tension continue, descente en 3 s.', 'bras', 'curl', 'Curl barre EZ'],
  ['curlc', 'Curl corde poulie', 'Biceps · avant-bras', 'Prise neutre sur la corde, coudes fixes, écarte légèrement en haut.', 'bras', 'hcurl', 'Curl marteau'],
  ['pupitre', 'Curl pupitre', 'Biceps', 'Bras posés sur le pupitre, ne tends pas complètement en bas.', 'bras', 'curl', 'Curl barre EZ'],
  ['tricb', 'Extension barre droite', 'Triceps', 'Coudes collés au corps, pousse la barre jusqu\'à l\'extension.', 'bras', 'pushdown', 'Extension triceps corde'],
  ['front', 'Barre au front', 'Triceps', 'Coudes pointés vers le plafond, descends la barre vers le front lentement.', 'bras', 'ohext', 'Extension nuque poulie'],
  ['dipsm', 'Dips machine', 'Triceps', 'Buste droit, pousse vers le bas jusqu\'à l\'extension, retour contrôlé.', 'bras', 'pushdown', 'Extension triceps corde'],
  ['kick', 'Kickback haltère', 'Triceps', 'Buste penché, coude fixe contre le corps, tends le bras vers l\'arrière.', 'bras', 'pushdown', 'Extension triceps corde'],
  ['nuqueh', 'Extension nuque haltère', 'Triceps (chef long)', 'Assis, haltère derrière la tête, coudes près des oreilles.', 'bras', 'ohext', 'Extension nuque poulie'],
  // Jambes
  ['smith', 'Squat à la Smith', 'Quadriceps · fessiers', 'Pieds un peu devant, descends cuisses parallèles, dos droit.', 'jamb', 'squat', 'Squat barre'],
  ['goblet', 'Goblet squat', 'Quadriceps · fessiers', 'Haltère contre la poitrine, coudes entre les genoux en bas.', 'jamb', 'squat', 'Squat barre'],
  ['fsquat', 'Front squat', 'Quadriceps', 'Barre sur l\'avant des épaules, coudes hauts, buste vertical.', 'jamb', 'squat', 'Squat barre'],
  ['bulg', 'Fentes bulgares', 'Quadriceps · fessiers', 'Pied arrière sur le banc, descends droit, genou avant dans l\'axe.', 'jamb', 'squat', 'Presse à cuisses'],
  ['fentes', 'Fentes marchées', 'Quadriceps · fessiers', 'Grand pas, genou arrière près du sol, buste droit.', 'jamb', 'squat', 'Leg extension'],
  ['stepup', 'Step-up sur banc', 'Quadriceps · fessiers', 'Pousse sur le talon du pied posé sur le banc, sans élan de la jambe arrière.', 'jamb', 'squat', 'Fentes bulgares'],
  ['lcassis', 'Leg curl assis', 'Ischio-jambiers', 'Cuisses bloquées, ramène les talons sous le siège, remontée en 3 s.', 'jamb', 'legcurl', 'Leg curl'],
  ['presseun', 'Presse à cuisses unilatérale', 'Quadriceps · fessiers', 'Un pied au centre de la plateforme, descends à 90°, sans décoller le bassin.', 'jamb', 'legpress', 'Presse à cuisses'],
  // Fessiers
  ['abduct', 'Abducteur machine', 'Moyen fessier', 'Buste légèrement penché en avant, écarte les genoux, 1 s en position ouverte.', 'fess', 'thrust', 'Hip thrust barre'],
  ['adduct', 'Adducteur machine', 'Adducteurs', 'Ramène les genoux lentement, sans claquer les coussins.', 'fess', 'thrust', 'Abducteur machine'],
  ['pont', 'Pont fessier', 'Fessiers', 'Dos au sol, pousse les hanches vers le haut, serre 1 s.', 'fess', 'thrust', 'Hip thrust barre'],
  ['kickf', 'Kickback fessier poulie', 'Fessiers', 'Buste penché, pousse la jambe vers l\'arrière sans cambrer le dos.', 'fess', 'legcurl', 'Hip thrust barre'],
  ['glutem', 'Hip thrust machine', 'Fessiers', 'Dos contre le coussin, monte jusqu\'à l\'alignement, serre 1 s.', 'fess', 'thrust', 'Hip thrust barre'],
  // Mollets
  ['mollas', 'Mollets assis machine', 'Mollets (soléaire)', 'Amplitude complète, 1 s en haut, descente lente.', 'moll', 'calfpress', 'Mollets debout machine'],
  ['mollsm', 'Mollets à la Smith', 'Mollets', 'Avant du pied sur une cale, talons bien bas, monte au maximum.', 'moll', 'calf', 'Mollets debout machine'],
  // Abdos
  ['crunchm', 'Crunch machine', 'Abdos', 'Enroule le buste vers le bassin, souffle en contractant.', 'abdo', 'wheel', 'Roue abdominale'],
  ['crunchp', 'Crunch à la poulie', 'Abdos', 'À genoux, corde près de la tête, enroule le dos vers le sol.', 'abdo', 'wheel', 'Crunch machine'],
  ['gainlat', 'Gainage latéral', 'Obliques', 'Sur un coude, corps aligné, hanches hautes. Les reps = secondes.', 'abdo', 'plank', 'Gainage', 1],
  ['chaise', 'Relevé de genoux (chaise romaine)', 'Abdos bas', 'Dos contre le dossier, monte les genoux vers la poitrine sans balancer.', 'abdo', 'legraise', 'Relevé de jambes suspendu']
];
for (const [id, n, m, c, g, p, a, t] of MORE) EX[id] = { n, m, c, a, g, p, ...(t ? { t } : {}) };

const BUILTIN = new Set(Object.keys(EX));
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Exercices perso : chargés depuis la base au démarrage et à chaque changement */
export type CustomEx = { id: string; n: string; m: string; c: string; g: Grp; p: string; t?: 1 };
export function registerCustom(list: CustomEx[]) {
  for (const id of Object.keys(EX)) if (!BUILTIN.has(id)) delete EX[id];
  for (const x of list) EX[x.id] = { n: x.n, m: x.m, c: x.c, a: '', g: x.g, p: x.p, ...(x.t ? { t: 1 as const } : {}), custom: true } as ExInfo;
}

/** Identifiant de l'exercice nommé comme l'alternative, pour afficher la bonne animation */
export function altId(id: string): string | null {
  const a = EX[id]?.a; if (!a) return null;
  const k = norm(a);
  return Object.keys(EX).find((x) => norm(EX[x].n) === k) || null;
}
export const patOf = (id: string) => EX[id]?.p || 'squat';
export const allIds = () => Object.keys(EX);
