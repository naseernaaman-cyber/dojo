// Écran Aujourd'hui (V2) : couverture de chapitre, calories, pas, poids, semaine en strip.
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../lib/db';
import { ARC, P, RIR, estMin, hiitOk, isMuscu, itName, linesFor, planFor, planW, stepGoal, weekOf, type SessionKey } from '../lib/program';
import { startSession, totals, useLive, useSettings, useSwaps } from '../lib/logic';
import { DL, addD, dIdx, fr, longDate, mondayOf, today } from '../lib/dates';
import Picto from '../components/Picto';
import { unlockAudio } from '../components/RestTimer';
import { Ic, Sheet, Stamp, type Tab } from '../components/ui';

export default function Today({ go }: { go: (t: Tab) => void }) {
  const st = useSettings();
  const live = useLive();
  const d = today();
  const w = weekOf(d, st.start);
  const it = planFor(d, st.start);
  const meals = useLiveQuery(() => db.meals.where('date').equals(d).toArray(), [d], []);
  const steps = useLiveQuery(() => db.steps.get(d), [d]);
  const weights = useLiveQuery(() => db.weights.orderBy('date').toArray(), [], []);
  const sessions = useLiveQuery(() => db.sessions.toArray(), [], []);
  const cardio = useLiveQuery(() => db.cardio.toArray(), [], []);
  const [sheet, setSheet] = useState<'steps' | 'weight' | null>(null);

  const t = totals(meals);
  const left = st.kcal - t.kcal;
  const protPct = Math.min(1, t.prot / st.prot);
  const kPct = Math.min(1, t.kcal / st.kcal);
  const sg = stepGoal(Math.max(1, w));
  const lw = weights[weights.length - 1], fw = weights[0];
  const doneToday = sessions.some((s) => s.date === d);
  const chap = sessions.filter((s) => s.key !== 'C').length + 1;
  const muscu = isMuscu(it.k);
  const swaps = useSwaps();
  const firstEx = muscu ? linesFor(it.k as SessionKey, swaps)[0][0] : 'presse';
  const monday = mondayOf(d);
  const mon = dIdx(d) === 0;

  const start = async () => { unlockAudio(); if (!live) await startSession(it, Math.max(1, w), d); go('seance'); };

  return (
    <div className="screen">
      {/* couverture de chapitre */}
      <section className="paper tone cut-b" style={{ position: 'relative', padding: '14px 14px 46px', overflow: 'hidden' }}>
        <span className="d" aria-hidden="true" style={{ position: 'absolute', right: -8, top: -26, fontSize: 150, lineHeight: 1, color: 'transparent', WebkitTextStroke: '2px rgba(12,12,12,.18)' }}>{String(w ? chap : 0).padStart(2, '0')}</span>
        <span className="kick">{w ? 'Arc ' + w + ' · Chapitre ' + chap : 'Prologue'}</span>
        <p className="caps" style={{ color: '#555', marginTop: 8 }}>{longDate(d)}</p>
        <h1 className="d" style={{ fontSize: 34, lineHeight: 1.02, marginTop: 2 }}>{ARC[w]}</h1>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, marginTop: 10 }}>
          <div style={{ background: 'var(--ink)', flex: 'none' }}><Picto ex={firstEx} width={150} still={!muscu} /></div>
          <div style={{ flex: 1 }}>
            {w === 0 ? (
              <><p className="d" style={{ fontSize: 20, lineHeight: 1.1 }}>D'ici là : marche</p>
                <p style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>Le programme démarre {longDate(st.start)}. Note déjà tes repas.</p></>
            ) : (
              <><p className="d" style={{ fontSize: 22, lineHeight: 1.05 }}>{itName(it)}</p>
                <p style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
                  {muscu ? P[it.k as keyof typeof P].x.length + ' exercices · ~' + estMin(it.k as keyof typeof P) + ' min' : it.k === 'C' ? (hiitOk(w) ? 'Vélo ou rameur · fractionné vélo possible' : 'Vélo ou rameur, rythme où tu peux parler') : it.k === 'W' ? fr(sg) + (w >= 2 ? ' pas, marche de 45 à 60 min' : ' pas, 30 min d\'un coup') : 'Sommeil et protéines'}
                </p></>
            )}
          </div>
        </div>
        {w > 0 && <p className="caption light" style={{ marginTop: 10 }}>{RIR[w]}</p>}
        {w > 0 && (muscu || it.k === 'C') && (
          doneToday
            ? <p style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, fontWeight: 900 }}><Stamp t="済" size={44} /> Chapitre bouclé. Repos mérité.</p>
            : <button className="btn ink-shadow block" style={{ marginTop: 14 }} onClick={start}><Ic n="play" s={18} />{live ? 'Reprendre la séance' : muscu ? 'Commencer' : 'Lancer le cardio'}</button>
        )}
      </section>

      {/* calories, en case d'encre qui chevauche la couverture */}
      <section className="case tone-ink" style={{ marginTop: -26, marginLeft: 18, padding: '14px 14px 14px 16px', border: '2px solid var(--paper)', display: 'flex', gap: 12 }} onClick={() => go('repas')}>
        <div style={{ flex: 1 }}>
          <p className="caps" style={{ color: left < 0 ? 'var(--red2)' : 'var(--mut)' }}>{left < 0 ? 'kcal de trop' : 'kcal restantes'}</p>
          <p className="d num mis" style={{ fontSize: 52, lineHeight: 1 }}>{fr(Math.abs(left))}</p>
          <p className="caps mut" style={{ marginTop: 10 }}>Protéines {fr(t.prot)} / {st.prot} g</p>
          <div style={{ height: 12, background: 'var(--p3)', marginTop: 5, position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, width: protPct * 100 + '%', backgroundImage: 'radial-gradient(var(--red) 1.7px,transparent 2px)', backgroundSize: '5px 5px', backgroundColor: 'rgba(229,38,46,.35)', transition: 'width .8s' }} />
          </div>
          <button className="link" onClick={(e) => { e.stopPropagation(); go('repas'); }}>+ Ajouter un repas</button>
        </div>
        {/* jauge verticale en points */}
        <div aria-label={'Mangé ' + Math.round(kPct * 100) + ' %'} style={{ width: 18, display: 'flex', flexDirection: 'column-reverse', gap: 3 }}>
          {Array.from({ length: 16 }, (_, i) => <span key={i} style={{ height: 6, borderRadius: 3, background: i < Math.round(kPct * 16) ? 'var(--red)' : 'var(--p3)' }} />)}
        </div>
      </section>

      {/* pas / poids séparés en diagonale */}
      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <button className="case" style={{ padding: '12px 12px 14px', textAlign: 'left', clipPath: 'polygon(0 0,100% 0,92% 100%,0 100%)' }} onClick={() => setSheet('steps')}>
          <p className="caps mut">Pas</p>
          <p className="d num" style={{ fontSize: 26 }}>{fr(steps?.steps || 0)}</p>
          <p style={{ fontSize: 12 }} className="mut">objectif {fr(sg)}</p>
          <div style={{ height: 6, background: 'var(--p3)', marginTop: 6, marginRight: 14 }}><div style={{ height: '100%', width: Math.min(100, (steps?.steps || 0) / sg * 100) + '%', background: 'var(--paper)' }} /></div>
        </button>
        <button className={'case' + (mon ? ' paper' : '')} style={{ padding: '12px 12px 14px 22px', textAlign: 'left', clipPath: 'polygon(8% 0,100% 0,100% 100%,0 100%)' }} onClick={() => setSheet('weight')}>
          <p className="caps" style={{ color: mon ? 'var(--red)' : 'var(--mut)' }}>{mon ? 'Jour de pesée' : 'Poids'}</p>
          <p className="d num" style={{ fontSize: 26 }}>{lw ? fr(lw.kg, 1) : '—'}<span style={{ fontSize: 14 }}> kg</span></p>
          <p style={{ fontSize: 12, opacity: .7 }}>{lw && fw && weights.length > 1 ? (lw.kg - fw.kg <= 0 ? '' : '+') + fr(lw.kg - fw.kg, 1) + ' kg depuis le début' : 'Lundi matin, à jeun'}</p>
        </button>
      </section>

      {/* la semaine en strip */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }} aria-label="La semaine">
        {planW(Math.max(1, w)).map((x, i) => {
          const dd = addD(monday, i);
          const ok = sessions.some((s) => s.date === dd) || (x.k === 'C' && cardio.some((c) => c.date === dd));
          const now = dd === d;
          const m = isMuscu(x.k);
          return (
            <div key={i} className={now ? 'paper' : 'case'} style={{ height: 66, padding: '6px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', borderTop: '4px solid ' + (m ? 'var(--red)' : x.k === 'C' ? 'var(--paper)' : 'transparent') }}
              aria-label={DL[i] + ' : ' + itName(x) + (ok ? ', fait' : '')}>
              <span className="caps" style={{ color: now ? 'var(--ink)' : 'var(--mut)' }}>{DL[i]}</span>
              {ok ? <Stamp t="済" size={26} /> : <span style={{ fontSize: 11, fontWeight: 900, opacity: .7 }}>{m ? x.k : x.k === 'C' ? 'Cardio' : x.k === 'W' ? 'Marche' : '—'}</span>}
            </div>
          );
        })}
      </section>

      {sheet === 'steps' && <StepsSheet d={d} v={steps?.steps} onClose={() => setSheet(null)} />}
      {sheet === 'weight' && <WeightSheet d={d} v={lw?.kg} onClose={() => setSheet(null)} />}
    </div>
  );
}

function StepsSheet({ d, v, onClose }: { d: string; v?: number; onClose: () => void }) {
  const [n, setN] = useState(v ?? 7000);
  return (
    <Sheet onClose={onClose}>
      <h2>Pas du jour</h2>
      <p className="mut" style={{ marginTop: 4 }}>Recopie le total affiché dans Huawei Santé.</p>
      <div className="qty">
        <button onClick={() => setN(Math.max(0, n - 500))} aria-label="Moins 500 pas">−</button>
        <b className="num" style={{ fontSize: 36 }}>{fr(n)}</b>
        <button onClick={() => setN(n + 500)} aria-label="Plus 500 pas">+</button>
      </div>
      <label className="fld"><span>Ou tape le nombre exact</span><input type="number" inputMode="numeric" value={n} onChange={(e) => setN(Math.max(0, parseInt(e.target.value) || 0))} /></label>
      <button className="btn block" style={{ marginTop: 16 }} onClick={async () => { await db.steps.put({ date: d, steps: n }); onClose(); }}>Enregistrer</button>
    </Sheet>
  );
}

function WeightSheet({ d, v, onClose }: { d: string; v?: number; onClose: () => void }) {
  const [kg, setKg] = useState(v ?? 96);
  return (
    <Sheet onClose={onClose}>
      <h2>Pesée</h2>
      <p className="mut" style={{ marginTop: 4 }}>Le lundi matin, à jeun, après être passé aux toilettes. Même balance à chaque fois.</p>
      <div className="qty">
        <button onClick={() => setKg(+(kg - 0.1).toFixed(1))} aria-label="Moins 100 grammes">−</button>
        <b className="num">{fr(kg, 1)}</b>
        <button onClick={() => setKg(+(kg + 0.1).toFixed(1))} aria-label="Plus 100 grammes">+</button>
      </div>
      <label className="fld"><span>Poids (kg)</span><input type="number" inputMode="decimal" step="0.1" value={kg} onChange={(e) => setKg(parseFloat(e.target.value.replace(',', '.')) || 0)} /></label>
      <button className="btn block" style={{ marginTop: 16 }} disabled={!(kg > 30 && kg < 300)} onClick={async () => { await db.weights.put({ date: d, kg }); onClose(); }}>Enregistrer</button>
    </Sheet>
  );
}
