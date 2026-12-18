// Écran Progrès (V2) : bilan de l'arc, courbes maison en SVG, réglages et sauvegarde.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, downloadExport, getKV, importAll, type SetLog } from '../lib/db';
import { EX, weekOf, weekDates, isMuscu, planW } from '../lib/program';
import { saveSettings, totals, useSettings } from '../lib/logic';
import { DL, addD, daysBetween, dIdx, fr, shortDate, today } from '../lib/dates';
import { Ic, Sheet, Stamp, toast } from '../components/ui';

type Pt = { label: string; v: number };

/** Courbe animée avec trame de points dessous */
function Curve({ pts, h = 150, ink = false, unit = '' }: { pts: Pt[]; h?: number; ink?: boolean; unit?: string }) {
  const W = 340, pl = 4, pr = 30, pt = 14, pb = 20;
  const path = useRef<SVGPathElement>(null);
  const id = useMemo(() => 'tr' + Math.random().toString(36).slice(2, 7), []);
  const vs = pts.map((p) => p.v);
  let mn = Math.min(...vs), mx = Math.max(...vs);
  if (mx - mn < 1) { mn -= 1; mx += 1; }
  const X = (i: number) => pl + (pts.length < 2 ? (W - pl - pr) / 2 : (i * (W - pl - pr)) / (pts.length - 1));
  const Y = (v: number) => pt + (1 - (v - mn) / (mx - mn)) * (h - pt - pb);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join('');
  const area = d + 'L' + X(pts.length - 1).toFixed(1) + ' ' + (h - pb) + 'L' + X(0).toFixed(1) + ' ' + (h - pb) + 'Z';
  const fg = ink ? 'var(--ink)' : 'var(--paper)';
  useEffect(() => {
    const p = path.current; if (!p || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const L = p.getTotalLength(); p.style.strokeDasharray = String(L); p.style.strokeDashoffset = String(L);
    p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 1.2s ease-out'; p.style.strokeDashoffset = '0';
  }, [d]);
  const last = pts[pts.length - 1];
  return (
    <svg viewBox={'0 0 ' + W + ' ' + h} width="100%" role="img" aria-label={'Dernière valeur ' + fr(last.v, 1) + unit}>
      <defs><pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#e5262e" /></pattern></defs>
      <path d={area} fill={'url(#' + id + ')'} opacity=".6" />
      <path ref={path} d={d} fill="none" stroke={fg} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => <circle key={i} cx={X(i)} cy={Y(p.v)} r={i === pts.length - 1 ? 5 : 2.5} fill={i === pts.length - 1 ? '#e5262e' : fg} />)}
      <text x={X(pts.length - 1) + 8} y={Y(last.v) + 4} fill={fg} fontSize="12" fontWeight="900">{fr(last.v, 1)}</text>
      <text x={pl} y={h - 4} fill={ink ? '#555' : '#9d988f'} fontSize="11">{pts[0].label}</text>
      {pts.length > 1 && <text x={X(pts.length - 1)} y={h - 4} fill={ink ? '#555' : '#9d988f'} fontSize="11" textAnchor="end">{last.label}</text>}
    </svg>
  );
}

export default function Progres() {
  const st = useSettings();
  const d = today();
  const weights = useLiveQuery(() => db.weights.orderBy('date').toArray(), [], []);
  const sessions = useLiveQuery(() => db.sessions.orderBy('date').toArray(), [], []);
  const meals = useLiveQuery(() => db.meals.where('date').aboveOrEqual(addD(d, -6)).toArray(), [d], []);
  const steps = useLiveQuery(() => db.steps.where('date').aboveOrEqual(addD(d, -6)).toArray(), [d], []);
  const cardio = useLiveQuery(() => db.cardio.toArray(), [], []);
  const [cfg, setCfg] = useState(false);
  const [exSel, setExSel] = useState<string | null>(null);

  const w = weekOf(d, st.start);
  const fw = weights[0], lw = weights[weights.length - 1];
  const delta = fw && lw ? lw.kg - fw.kg : 0;
  const weeksSince = fw && lw ? Math.max(1, daysBetween(fw.date, lw.date) / 7) : 1;
  const rate = delta / weeksSince;
  const inRhythm = weights.length > 1 && rate <= -0.4 && rate >= -1.1;

  // charges : meilleure série par séance (plus lourde, puis plus de reps)
  const exKeys = useMemo(() => {
    const s = new Set<string>(); sessions.forEach((x) => Object.keys(x.exercises).forEach((k) => s.add(k))); return [...s];
  }, [sessions]);
  const exCur = exSel && exKeys.includes(exSel) ? exSel : exKeys[0];
  const best = (l: SetLog[]) => l.reduce((a, b) => (b.kg > a.kg || (b.kg === a.kg && b.reps > a.reps) ? b : a));
  const loadPts: Pt[] = exCur ? sessions.filter((s) => s.exercises[exCur]?.length).map((s) => { const b = best(s.exercises[exCur]); return { label: shortDate(s.date), v: b.kg || b.reps }; }) : [];
  const exLabel = (k: string) => { const [id, alt] = k.split('~'); return (alt ? EX[id]?.a : EX[id]?.n) || 'Exercice supprimé'; };

  // records : meilleure série de chaque exercice sur la dernière semaine active
  const records = exKeys.map((k) => {
    const ls = sessions.filter((s) => s.exercises[k]?.length);
    const b = best(ls[ls.length - 1].exercises[k]);
    const prev = ls.length > 1 ? best(ls[ls.length - 2].exercises[k]) : null;
    return { k, b, up: !!prev && (b.kg > prev.kg || (b.kg === prev.kg && b.reps > prev.reps)) };
  }).filter((r) => r.up).slice(0, 4);

  const days = Array.from({ length: 7 }, (_, i) => addD(d, i - 6));
  const kc = days.map((x) => totals(meals.filter((m) => m.date === x)).kcal);
  const kMax = Math.max(st.kcal * 1.3, ...kc);
  const stp = days.map((x) => steps.find((s) => s.date === x)?.steps || 0);

  return (
    <div className="screen">
      <header style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '4px 2px' }}>
        <div>
          <span className="kick">{w ? 'Arc ' + w + ' sur 8' : 'Prologue'}</span>
          <h1 className="d" style={{ fontSize: 34, lineHeight: 1.05, marginTop: 8 }}>Le bilan</h1>
        </div>
        <button className="icon-btn" onClick={() => setCfg(true)} aria-label="Réglages"><Ic n="gear" /></button>
      </header>

      <BackupReminder onOpen={() => setCfg(true)} />

      {/* héros poids */}
      <section className="paper cut-b" style={{ padding: '14px 14px 38px', position: 'relative' }}>
        <p className="caps" style={{ color: '#555' }}>Poids · {weights.length} pesée{weights.length > 1 ? 's' : ''}</p>
        {weights.length ? (
          <>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span className="d num mis" style={{ fontSize: 60, lineHeight: 1 }}>{delta > 0 ? '+' : delta < 0 ? '−' : ''}{fr(Math.abs(delta), 1)}</span>
              <span className="d" style={{ fontSize: 18 }}>kg</span>
            </div>
            <p style={{ fontWeight: 700, fontSize: 14 }}>{fr(lw.kg, 1)} kg aujourd'hui{weights.length > 1 ? ' · ' + (rate <= 0 ? '' : '+') + fr(rate, 2) + ' kg / semaine' : ''}</p>
            {inRhythm && <span className="stamp" style={{ position: 'absolute', right: 14, top: 14, padding: '6px 8px', fontSize: 13, width: 'auto', height: 'auto' }}>DANS LE RYTHME</span>}
            {weights.length > 1 && <div style={{ marginTop: 6 }}><Curve pts={weights.map((x) => ({ label: shortDate(x.date), v: x.kg }))} ink unit=" kg" /></div>}
          </>
        ) : <p style={{ fontWeight: 700, marginTop: 8 }}>Première pesée lundi matin, à jeun, depuis l'écran Aujourd'hui.</p>}
      </section>

      {/* records */}
      {records.length > 0 && (
        <section className="case" style={{ padding: 12, border: '2px solid var(--paper)' }}>
          <p className="caps mut">Records récents</p>
          {records.map((r) => (
            <div key={r.k} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
              <Stamp t="記" size={32} />
              <span style={{ flex: 1, fontWeight: 900, fontSize: 14 }}>{exLabel(r.k)}</span>
              <span className="d num">{r.b.kg ? fr(r.b.kg, 1) + ' × ' : ''}{r.b.reps}</span>
            </div>
          ))}
        </section>
      )}

      {/* charges */}
      <section className="case" style={{ padding: 12 }}>
        <p className="caps mut">Charges · meilleure série par séance</p>
        {exKeys.length ? (
          <>
            <div className="chips" style={{ marginTop: 8 }}>
              {exKeys.map((k) => <button key={k} className={'chip' + (k === exCur ? ' on' : '')} onClick={() => setExSel(k)}>{exLabel(k)}</button>)}
            </div>
            {loadPts.length > 0 && <Curve key={exCur} pts={loadPts} h={130} unit={EX[exCur!.split('~')[0]]?.t ? ' s' : ' kg'} />}
          </>
        ) : <p className="mut" style={{ fontSize: 14, marginTop: 6 }}>Les courbes apparaîtront après ta première séance.</p>}
      </section>

      {/* 7 jours */}
      <section className="case" style={{ padding: 12 }}>
        <p className="caps mut">Calories · 7 jours</p>
        <div style={{ position: 'relative', height: 110, display: 'flex', alignItems: 'flex-end', gap: 6, marginTop: 10 }}>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: (st.kcal / kMax) * 100 + '%', borderTop: '2px dashed var(--red)' }} aria-hidden="true">
            <span style={{ position: 'absolute', right: 0, top: -18, fontSize: 11, fontWeight: 900, color: 'var(--red2)' }}>{fr(st.kcal)}</span>
          </div>
          {kc.map((k, i) => (
            <div key={i} style={{ flex: 1, height: Math.max(2, (k / kMax) * 100) + '%', backgroundColor: k > st.kcal ? 'var(--red)' : 'var(--paper)', backgroundImage: k > st.kcal ? undefined : 'radial-gradient(rgba(12,12,12,.35) 1px,transparent 1.4px)', backgroundSize: '5px 5px', transition: 'height .8s' }} title={fr(k) + ' kcal'} />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>{days.map((x) => <span key={x} className="caps mut" style={{ flex: 1, textAlign: 'center', color: x === d ? 'var(--paper)' : undefined }}>{DL[dIdx(x)]}</span>)}</div>
        <p className="caps mut" style={{ marginTop: 14 }}>Pas · 7 jours</p>
        <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
          {stp.map((s, i) => <span key={i} className="num" style={{ flex: 1, textAlign: 'center', fontSize: 12, fontWeight: 900, padding: '6px 0', background: s >= 7000 ? 'var(--p3)' : 'var(--p2)', color: s >= 10000 ? 'var(--red2)' : undefined }}>{s ? fr(s / 1000, 1) + 'k' : '—'}</span>)}
        </div>
      </section>

      {/* les 8 semaines */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 4 }} aria-label="Les 8 semaines">
        {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => {
          const ds = weekDates(st.start, n);
          const plan = planW(n);
          const need = plan.filter((x) => isMuscu(x.k) && !x.o).length;
          const got = ds.filter((x) => sessions.some((s) => s.date === x && s.key !== 'C')).length;
          const cd = ds.filter((x) => cardio.some((c) => c.date === x)).length;
          const cur = n === w;
          return (
            <div key={n} className={cur ? 'paper' : 'case'} style={{ padding: '8px 8px', minHeight: 64, opacity: n > Math.max(w, 1) ? .5 : 1 }}>
              <span className="d" style={{ fontSize: 16 }}>S{n}</span>
              <p style={{ fontSize: 11, fontWeight: 900, marginTop: 2 }}>{got}/{need} muscu · {cd} cardio</p>
              {got >= need && <Stamp t="済" size={22} style={{ marginTop: 2 }} />}
            </div>
          );
        })}
      </section>

      {cfg && <Settings onClose={() => setCfg(false)} st={st} />}
    </div>
  );
}

function BackupReminder({ onOpen }: { onOpen: () => void }) {
  const last = useLiveQuery(() => getKV<string | null>('lastExport', null), [], null);
  const n = useLiveQuery(() => db.sessions.count(), [], 0);
  if (!n || (last && daysBetween(last, today()) < 7)) return null;
  return (
    <button className="caption light" style={{ textAlign: 'left', width: '100%' }} onClick={onOpen}>
      {last ? 'Dernière sauvegarde le ' + shortDate(last) + '.' : 'Aucune sauvegarde pour l\'instant.'} Exporte tes données (Réglages).
    </button>
  );
}

function Settings({ onClose, st }: { onClose: () => void; st: { start: string; kcal: number; prot: number } }) {
  const [x, setX] = useState(st);
  const file = useRef<HTMLInputElement>(null);
  const [notif, setNotif] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'denied');
  const save = async () => {
    // le début doit être un lundi
    const s = addD(x.start, -dIdx(x.start));
    await saveSettings({ ...x, start: s }); toast(s !== x.start ? 'Début calé sur le lundi ' + shortDate(s) + '.' : 'Réglages enregistrés.'); onClose();
  };
  const imp = async (f: File) => {
    try { await importAll(await f.text()); toast('Données restaurées.'); onClose(); }
    catch (e) { toast((e as Error).message || 'Fichier illisible.'); }
  };
  return (
    <Sheet onClose={onClose}>
      <h2>Réglages</h2>
      <label className="fld"><span>Début du programme (un lundi)</span><input type="date" value={x.start} onChange={(e) => e.target.value && setX({ ...x, start: e.target.value })} /></label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <label className="fld"><span>Cible kcal</span><input type="number" inputMode="numeric" value={x.kcal} onChange={(e) => setX({ ...x, kcal: +e.target.value || 0 })} /></label>
        <label className="fld"><span>Cible protéines (g)</span><input type="number" inputMode="numeric" value={x.prot} onChange={(e) => setX({ ...x, prot: +e.target.value || 0 })} /></label>
      </div>
      <button className="btn block" style={{ marginTop: 16 }} onClick={save}>Enregistrer</button>

      <p className="caps mut" style={{ marginTop: 22 }}>Fin de repos</p>
      {notif === 'granted'
        ? <p style={{ fontSize: 14, marginTop: 6 }}>Notifications activées : la fin du repos s'affiche même écran éteint (et sur la montre si Huawei Santé relaie le navigateur).</p>
        : <button className="btn ghost block" style={{ marginTop: 8 }} onClick={async () => setNotif(await Notification.requestPermission())}>Autoriser les notifications</button>}

      <p className="caps mut" style={{ marginTop: 22 }}>Sauvegarde</p>
      <p style={{ fontSize: 14, marginTop: 6 }}>Tout reste sur ce téléphone. Exporte chaque semaine et garde le fichier ailleurs.</p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 10 }}>
        <button className="btn ghost" onClick={() => downloadExport()}>Exporter</button>
        <button className="btn ghost" onClick={() => file.current?.click()}>Importer</button>
      </div>
      <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f && confirm('Remplacer toutes les données par ce fichier ?')) imp(f); e.target.value = ''; }} />
    </Sheet>
  );
}
