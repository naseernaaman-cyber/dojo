// Dates en heure locale, au format YYYY-MM-DD. Jamais toISOString() pour le jour.
export const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const today = () => ymd(new Date());
export const pd = (s: string) => { const a = s.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
export const addD = (s: string, n: number) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
/** 0 = lundi … 6 = dimanche */
export const dIdx = (s: string) => (pd(s).getDay() + 6) % 7;
export const mondayOf = (s: string) => addD(s, -dIdx(s));
export const daysBetween = (a: string, b: string) => Math.round((pd(b).getTime() - pd(a).getTime()) / 864e5);

export const DN = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const DL = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MO = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export const longDate = (s: string) => { const d = pd(s); return DN[dIdx(s)] + ' ' + d.getDate() + ' ' + MO[d.getMonth()]; };
export const shortDate = (s: string) => { const d = pd(s); return d.getDate() + ' ' + MS[d.getMonth()]; };
export const capsDate = (s: string) => { const d = pd(s); return (DN[dIdx(s)].slice(0, 3) + '. ' + d.getDate() + ' ' + MS[d.getMonth()]).toUpperCase(); };

export const fr = (n: number, dec = 0) => Number(n || 0).toLocaleString('fr-FR', { maximumFractionDigits: dec, minimumFractionDigits: dec });
export const mmss = (s: number) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + pad(s % 60); };
