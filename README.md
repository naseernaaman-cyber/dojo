# Dojo · app sport (PWA)

Suivi salle + calories, 100 % local (IndexedDB), design « planches manga » V2.

## Lancer sur le PC

```powershell
npm install
npm run dev
```

Ouvre l'adresse « Network » affichée (ex. `http://192.168.x.x:5173`) sur le téléphone, s'il est sur le même Wi-Fi, pour un premier essai. L'installation sur l'écran d'accueil et le mode hors ligne demandent du HTTPS : voir plus bas.

## Construire

```powershell
npm run build
npm run preview
```

## Mettre en ligne (HTTPS, nécessaire pour l'installation)

- **Vercel** : importer le dossier. Build `npm run build`, sortie `dist`.
- **GitHub Pages** : construire avec `$env:VITE_BASE='/nom-du-depot/'; npm run build`, puis publier `dist`.

Sur le téléphone : ouvrir l'adresse, puis « Ajouter à l'écran d'accueil ». Vérifier quel navigateur le propose (navigateur Huawei ou un navigateur Chromium).

## Structure

- `src/lib/program.ts` : programme de 8 semaines (EX, P, W1, WN), calendrier.
- `src/lib/foods.ts` : bibliothèque d'aliments.
- `src/lib/db.ts` : schéma Dexie, export/import JSON.
- `src/lib/logic.ts` : double progression, séance en cours, chrono.
- `src/lib/pictos.ts` : copie de `design/pictos.js` (moteur des pictogrammes).
- `src/screens/*` : Aujourd'hui, Séance, Repas, Progrès.
- `src/components/RestTimer.tsx` : chrono de repos et de cardio.

## À tester sur le téléphone

Installation, vibration en fin de repos, notification sur la montre via Huawei Santé, écran qui reste allumé pendant la séance, reprise après une mise en veille.
