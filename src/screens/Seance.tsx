// Écran Séance : programme sur 8 semaines, puis mode focus (un exercice par écran) pendant la séance.
import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getKV, type LiveSession, type LiveEx } from '../lib/db';
import { EX, P, RIR, ARC, HIIT_TXT, WARMUP, exKey, exName, hiitOk, isMuscu, itName, linesFor, planW, setsFor, videoSearch, weekOf, weekDates, estMin, type PlanItem, type SessionKey } from '../lib/program';
import { abandonSession, finishSession, lastPerf, replaceEx, saveLive, setSwap, startRest, startSession, suggestFrom, useLive, useSettings, useSwaps, vibrate, type Suggestion } from '../lib/logic';
import { altId } from '../lib/catalog';
import ExPicker from '../components/ExPicker';
import { DN, fr, mmss, shortDate, today } from '../lib/dates';
import Picto from '../components/Picto';
import { unlockAudio } from '../components/RestTimer';
import { Ic, Sheet, Stamp, Stepper, sfx, toast, type Tab } from '../components/ui';

export default function Seance({ go }: { go: (t: Tab) => void }) {
  const live = useLive();
  if (live === undefined) return <div className="screen" />;
  return live ? <Focus live={live} go={go} /> : <Programme />;
}

/* ================= PROGRAMME ================= */
function Programme() {
  const st = useSettings();
  const d = today();
  const cur = Math.max(1, weekOf(d, st.start));
  const [w, setW] = useState(cur);
  const [open, setOpen] = useState<number | null>(null);
  const [pick, setPick] = useState<{ slot: string; id: string } | null>(null);
  const [cat, setCat] = useState(false);
  const swaps = useSwaps();
  const sessions = useLiveQuery(() => db.sessions.toArray(), [], []);
  const cardio = useLiveQuery(() => db.cardio.toArray(), [], []);
  const dates = weekDates(st.start, w);
  const plan = planW(w);
  const start = async (it: PlanItem) => { unlockAudio(); await startSession(it, w, d); };

  return (
    <div className="screen">
      <header style={{ padding: '4px 2px 2px' }}>
        <span className="kick">Arc {w} · {ARC[w]}</span>
        <h1 className="d" style={{ fontSize: 34, lineHeight: 1.05, marginTop: 8 }}>Le programme</h1>
        <p className="mut" style={{ fontSize: 14, marginTop: 4 }}>{RIR[w]}</p>
      </header>
      <div className="chips" role="tablist" aria-label="Semaines">
        {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
          <button key={n} role="tab" aria-selected={n === w} className={'chip' + (n === w ? ' on' : '')} onClick={() => { setW(n); setOpen(null); }}>S{n}{n === cur ? ' ·' : ''}</button>
        ))}
      </div>
      {plan.map((it, i) => {
        const date = dates[i];
        const done = sessions.some((s) => s.date === date && s.key === it.k) || (it.k === 'C' && cardio.some((c) => c.date === date));
        const isToday = date === d;
        const muscu = isMuscu(it.k);
        const expanded = open === i;
        return (
          <div key={i} className={'case' + (isToday ? ' paper' : '')} style={{ padding: '12px 12px', borderLeft: muscu ? '6px solid var(--red)' : '6px solid transparent' }}>
            <button style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left', minHeight: 44 }} onClick={() => setOpen(expanded ? null : i)} aria-expanded={expanded}>
              <span style={{ width: 54 }}>
                <span className="caps" style={{ display: 'block', color: isToday ? 'var(--red)' : 'var(--mut)' }}>{DN[i].slice(0, 3)}</span>
                <span style={{ fontSize: 12, color: isToday ? '#555' : 'var(--mut)' }}>{shortDate(date)}</span>
              </span>
              <span style={{ flex: 1 }}>
                <span className="d" style={{ fontSize: 18, display: 'block', lineHeight: 1.15 }}>{itName(it)}</span>
                {muscu && <span style={{ fontSize: 13, color: isToday ? '#555' : 'var(--mut)' }}>{P[it.k as keyof typeof P].x.length} exercices · ~{estMin(it.k as keyof typeof P)} min</span>}
              </span>
              {done && <Stamp t="済" size={36} />}
            </button>
            {expanded && muscu && (
              <div style={{ marginTop: 8 }}>
                {linesFor(it.k as SessionKey, swaps, w).map((x, xi) => (
                  <div key={xi} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderTop: '1px solid ' + (isToday ? 'rgba(12,12,12,.12)' : 'var(--line)') }}>
                    <div style={{ background: 'var(--p1)', flex: 'none' }}><Picto ex={x[0]} width={64} still /></div>
                    <div style={{ flex: 1, fontSize: 14 }}>
                      <b style={{ display: 'block' }}>{EX[x[0]].n}</b>
                      <span style={{ opacity: .7 }}>{setsFor(x, w)} × {x[2] === x[3] ? x[2] : x[2] + '–' + x[3]}{EX[x[0]].t ? ' s' : ''} · repos {x[4]} s{x[5] ? ' · superset avec le suivant' : ''}</span>
                      {swaps[it.k + ':' + xi] && (
                        <span style={{ display: 'block', fontSize: 12, color: 'var(--red)', fontWeight: 900 }}>
                          Remplace {EX[P[it.k as SessionKey].x[xi][0]].n} · <button style={{ textDecoration: 'underline', color: 'inherit', fontWeight: 900, minHeight: 32 }} onClick={() => setSwap(it.k + ':' + xi, null)}>remettre</button>
                        </span>
                      )}
                    </div>
                    <button className="icon-btn" onClick={() => setPick({ slot: it.k + ':' + xi, id: x[0] })} aria-label={'Remplacer ' + EX[x[0]].n} style={{ borderColor: isToday ? 'rgba(12,12,12,.3)' : undefined }}><Ic n="swap" s={18} /></button>
                  </div>
                ))}
                <button className="btn block" style={{ marginTop: 10 }} onClick={() => start(it)}><Ic n="play" s={18} />Faire cette séance aujourd'hui</button>
              </div>
            )}
            {expanded && it.k === 'C' && <>{hiitOk(w) && <p style={{ fontSize: 14, marginTop: 6, opacity: .8 }}>{HIIT_TXT}</p>}<button className="btn block" style={{ marginTop: 8 }} onClick={() => start(it)}><Ic n="play" s={18} />Lancer le cardio</button></>}
            {expanded && (it.k === 'W' || it.k === 'R') && <p style={{ fontSize: 14, marginTop: 6, opacity: .8 }}>{it.k === 'W' ? (w >= 2 ? 'Marche active de 45 à 60 min, d\'un coup si possible.' : 'Marche active : 30 min d\'un coup si possible.') : 'Récupération : sommeil et protéines.'}</p>}
          </div>
        );
      })}
      <button className="btn ghost block" onClick={() => setCat(true)}><Ic n="search" />Tous les exercices</button>
      {cat && <ExPicker onClose={() => setCat(false)} />}
      {pick && <ExPicker current={pick.id} onClose={() => setPick(null)} onPick={async (id) => { await setSwap(pick.slot, id); setPick(null); toast(EX[id].n + ' entre dans le programme.'); }} />}
      <p className="mut" style={{ fontSize: 13, padding: '4px 2px' }}>{WARMUP} Cardio doux après la muscu : 20 min en S1-S3, puis 25 min.</p>
    </div>
  );
}

/* ================= SÉANCE EN COURS ================= */
function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null;
    const req = async () => { try { lock = await (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request('screen') || null; } catch { /* refusé */ } };
    req();
    const vis = () => { if (document.visibilityState === 'visible') req(); };
    document.addEventListener('visibilitychange', vis);
    return () => { document.removeEventListener('visibilitychange', vis); lock?.release().catch(() => {}); };
  }, []);
}

function Focus({ live, go }: { live: LiveSession; go: (t: Tab) => void }) {
  useWakeLock();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const [arm, setArm] = useState<'fin' | 'quit' | null>(null);
  useEffect(() => { if (!arm) return; const id = setTimeout(() => setArm(null), 3000); return () => clearTimeout(id); }, [arm]);
  const nbChap = useLiveQuery(() => db.sessions.count(), [], 0);

  const pages = live.ex.length + 1; // + page cardio
  const idx = Math.min(live.idx, pages - 1);
  const totalSets = live.ex.reduce((a, e) => a + e.sets.length, 0);
  const doneSets = live.ex.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0);
  const setIdx = (i: number) => saveLive({ ...live, idx: Math.max(0, Math.min(pages - 1, i)) });

  const finish = async () => {
    if (arm !== 'fin') { setArm('fin'); vibrate(30); return; }
    await finishSession(live); sfx('完'); vibrate([200, 80, 200]);
    toast('Chapitre ' + (nbChap + 1) + ' terminé.'); go('today');
  };
  const quit = async () => {
    if (arm !== 'quit') { setArm('quit'); vibrate(30); return; }
    await abandonSession(); toast('Séance abandonnée.');
  };

  return (
    <div className="screen focus">
      {/* barre haute */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button className={'icon-btn'} onClick={quit} aria-label="Abandonner la séance" style={arm === 'quit' ? { background: 'var(--red)', borderColor: 'var(--red)' } : undefined}><Ic n="close" /></button>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', gap: 3 }} aria-label={doneSets + ' séries sur ' + totalSets}>
            {Array.from({ length: pages }, (_, i) => {
              const e = live.ex[i];
              const full = e ? e.sets.every((s) => s.done) : live.cardio.done > 0;
              return <span key={i} style={{ flex: 1, height: 10, transform: 'skewX(-20deg)', background: full ? 'var(--red)' : i === idx ? 'var(--paper)' : 'var(--p3)' }} />;
            })}
          </div>
          <p className="caps mut" style={{ marginTop: 5 }}>{arm === 'quit' ? 'Appuie encore pour abandonner' : (live.key === 'C' ? 'Cardio' : P[live.key].n) + ' · ' + mmss((now - live.t0) / 1000)}</p>
        </div>
        <span className="d num" style={{ fontSize: 20 }}>{Math.min(idx + 1, live.ex.length) || 1}<span className="mut" style={{ fontSize: 14 }}>/{live.ex.length || 1}</span></span>
      </div>

      {idx < live.ex.length
        ? <ExPage key={idx} live={live} i={idx} />
        : <CardioPage live={live} />}

      {/* navigation entre exercices */}
      <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
        <button className="icon-btn" style={{ width: 54, height: 54 }} onClick={() => setIdx(idx - 1)} disabled={idx === 0} aria-label="Exercice précédent"><Ic n="left" /></button>
        {idx < pages - 1
          ? <NextPanel live={live} i={idx + 1} onClick={() => setIdx(idx + 1)} />
          : <button className="btn block" onClick={finish} style={{ flex: 1 }}>{arm === 'fin' ? 'Appuie encore pour terminer' : 'Terminer la séance'}</button>}
      </div>
    </div>
  );
}

function NextPanel({ live, i, onClick }: { live: LiveSession; i: number; onClick: () => void }) {
  const e = live.ex[i];
  return (
    <button onClick={onClick} className="case" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: '4px 12px 4px 4px', minHeight: 54, textAlign: 'left', border: '2px solid var(--line)' }}>
      {e ? <span style={{ background: 'var(--p2)' }}><Picto ex={e.id} width={56} still /></span> : <span style={{ width: 56, display: 'flex', justifyContent: 'center' }}><Ic n="play" /></span>}
      <span style={{ flex: 1 }}>
        <span className="caps mut" style={{ display: 'block' }}>Suivant</span>
        <b style={{ fontSize: 14, lineHeight: 1.2 }}>{e ? exName(e.id, e.alt) : 'Cardio de fin'}</b>
      </span>
      <Ic n="right" />
    </button>
  );
}

function ExPage({ live, i }: { live: LiveSession; i: number }) {
  const e = live.ex[i];
  const info = EX[e.id];
  const timed = !!info.t;
  const key = exKey(e.id, e.alt);
  const name = exName(e.id, e.alt);
  const [sg, setSg] = useState<Suggestion | null>(null);
  const [sheet, setSheet] = useState(false);
  const [stampAt, setStampAt] = useState(-1);
  const video = useLiveQuery(() => db.videos.get(key), [key]);
  useEffect(() => { let ok = true; lastPerf(key).then((l) => ok && setSg(suggestFrom(l, e.x, e.id))); return () => { ok = false; }; }, [key]);

  const upd = (fn: (e: LiveEx) => void) => { const c: LiveSession = structuredClone(live); fn(c.ex[i]); saveLive(c); };
  const setVal = (j: number, field: 'kg' | 'reps', v: number) => upd((ex) => {
    ex.sets[j][field] = v;
    for (let k = j + 1; k < ex.sets.length; k++) if (!ex.sets[k].done) ex.sets[k][field] = v; // recopie sur les séries suivantes non faites
  });
  const isA1 = !!e.x[5] && !!live.ex[i + 1];
  const isA2 = i > 0 && !!live.ex[i - 1].x[5];
  const pair = isA1 ? live.ex[i + 1] : isA2 ? live.ex[i - 1] : null;
  const validate = (j: number) => {
    unlockAudio();
    const c: LiveSession = structuredClone(live);
    const ex = c.ex[i];
    const was = ex.sets[j].done;
    ex.sets[j].done = !was;
    if (was) { saveLive(c); return; }
    const full = ex.sets.every((s) => s.done);
    saveLive(c);
    setStampAt(j);
    vibrate(60);
    sfx(full ? 'よし!' : 'ドン!');
    // change d'écran après le SFX (relu en base pour ne rien écraser)
    const goTo = (to: number, ms = 900) => setTimeout(async () => { const l = await getKV<LiveSession | null>('live', null); if (l && l.idx === i) saveLive({ ...l, idx: to }); }, ms);
    // superset : A1 enchaîne sur A2 sans repos ; après A2, repos puis retour sur A1
    const partner = isA1 ? c.ex[i + 1] : isA2 ? c.ex[i - 1] : null;
    const partnerLeft = !!partner && partner.sets.some((s) => !s.done);
    if (isA1 && partnerLeft) { goTo(i + 1, 600); return; }
    if (isA2 && partnerLeft) { startRest(e.x[4], 'Superset · ' + exName(partner!.id, partner!.alt)); goTo(i - 1, 600); return; }
    let to = i + 1;
    if (isA1 && partner && !partnerLeft) to = i + 2; // A2 déjà fini
    const lastOfAll = full && to >= c.ex.length;
    const nextLabel = full ? (c.ex[to] ? exName(c.ex[to].id, c.ex[to].alt) : 'Cardio de fin') : name + ' · série ' + (ex.sets.findIndex((s) => !s.done) + 1);
    if (!lastOfAll || !full) startRest(e.x[4], nextLabel);
    if (full) goTo(Math.min(to, c.ex.length));
  };
  const nextUndone = e.sets.findIndex((s) => !s.done);
  const [chg, setChg] = useState<'menu' | 'cat' | null>(null);
  const alt = e.orig ? null : altId(e.id);
  const useAlt = async () => { setChg(null); if (alt) await replaceEx(live, i, alt, e.id); };
  const back = async () => { setChg(null); if (e.orig) await replaceEx(live, i, e.orig); };
  const pickOther = async (id: string, scope: 'once' | 'always') => {
    setChg(null);
    if (scope === 'always' && live.key !== 'C') { await setSwap(live.key + ':' + i, id); toast(EX[id].n + ' entre dans le programme.'); }
    await replaceEx(live, i, id, scope === 'always' ? undefined : e.orig || e.id);
  };
  const addSet = () => upd((ex) => { const l = ex.sets[ex.sets.length - 1]; ex.sets.push({ kg: l?.kg ?? 0, reps: l?.reps ?? ex.x[2], done: false }); });
  const delSet = () => upd((ex) => { if (ex.sets.length > 1) ex.sets.pop(); });
  const range = e.x[2] === e.x[3] ? String(e.x[2]) : e.x[2] + '–' + e.x[3];

  return (
    <>
      {/* case papier du mouvement */}
      <div className="paper tone cut-b" style={{ position: 'relative', padding: '8px 8px 26px', display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'var(--ink)', width: '100%', display: 'flex', justifyContent: 'center' }}>
          <Picto ex={e.id} width={Math.min(300, window.innerWidth - 60)} />
        </div>
        <div style={{ position: 'absolute', right: 14, top: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <a className="icon-btn" style={{ background: 'var(--paper)', color: 'var(--ink)', borderColor: 'var(--ink)' }} href={video?.url || videoSearch(name)} target="_blank" rel="noopener" aria-label="Voir en vidéo"><Ic n="video" /></a>
          <button className="icon-btn" style={{ background: e.orig ? 'var(--red)' : 'var(--paper)', color: e.orig ? '#fff' : 'var(--ink)', borderColor: 'var(--ink)' }} onClick={() => setChg('menu')} aria-label="Changer d'exercice"><Ic n="swap" /></button>
          <button className="icon-btn" style={{ background: 'var(--paper)', color: 'var(--ink)', borderColor: 'var(--ink)' }} onClick={() => setSheet(true)} aria-label="Conseil d'exécution"><Ic n="info" /></button>
        </div>
      </div>

      <div style={{ marginTop: -6 }}>
        <h2 className="d mis" style={{ fontSize: name.length > 20 ? 26 : 32, lineHeight: 1.02, textTransform: 'uppercase' }}>{name}</h2>
        <p className="mut" style={{ fontSize: 13, marginTop: 4 }}>{e.orig ? 'À la place de ' + EX[e.orig].n + ' · ' : e.alt ? 'Alternative · ' : ''}{info.m} · {e.sets.length} × {range}{timed ? ' s' : ''} · repos {e.x[4]} s</p>
        {pair && <p className="caption light" style={{ marginTop: 6, fontSize: 13 }}><b>Superset</b> avec {exName(pair.id, pair.alt)} : {isA1 ? 'enchaîne sans repos' : 'repos ' + e.x[4] + ' s, puis on revient sur ' + exName(pair.id, pair.alt)}.</p>}
        {i === 0 && e.sets.every((s) => !s.done) && <p className="mut" style={{ fontSize: 13, marginTop: 6 }}>{WARMUP}</p>}
        {sg && <p style={{ fontSize: 14, marginTop: 6, borderLeft: '4px solid ' + (sg.up ? 'var(--red)' : 'var(--paper)'), paddingLeft: 8 }}>{sg.text}<b className={sg.up ? 'red' : ''}>{sg.strong}</b></p>}
      </div>

      {/* séries */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {e.sets.map((s, j) => (
          <div key={j} className="case" style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 6px 6px 8px', background: s.done ? 'var(--p2)' : j === nextUndone ? 'var(--p1)' : 'var(--p1)', borderLeft: '4px solid ' + (j === nextUndone ? 'var(--red)' : 'transparent') }}>
            <span className="d" style={{ width: 12, color: 'var(--mut)', fontSize: 14 }}>{j + 1}</span>
            {timed
              ? <span style={{ flex: 1 }} />
              : <Stepper label={'Série ' + (j + 1) + ' kilos'} value={s.kg} step={2.5} onChange={(v) => setVal(j, 'kg', v)} fmt={(v) => fr(v, v % 1 ? 1 : 0)} />}
            <Stepper label={'Série ' + (j + 1) + (timed ? ' secondes' : ' reps')} value={s.reps} step={timed ? 5 : 1} min={1} onChange={(v) => setVal(j, 'reps', v)} fmt={(v) => v + (timed ? 's' : '')} />
            <button onClick={() => validate(j)} aria-label={(s.done ? 'Annuler la série ' : 'Valider la série ') + (j + 1)} aria-pressed={s.done}
              style={{ width: 46, height: 46, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', border: s.done ? 0 : '2px solid var(--paper)' }}>
              {s.done ? <Stamp t="済" size={38} anim={stampAt === j} /> : <Ic n="check" />}
            </button>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }} className="mut caps">
          <span>{e.sets.length > 1 && <button className="link" style={{ color: 'var(--mut)' }} onClick={delSet}>− Série</button>}</span>
          <span>kg · {timed ? 'secondes' : 'reps'}</span>
          <button className="link" onClick={addSet}>+ Série</button>
        </div>
      </div>

      {nextUndone >= 0 && <Swipe label={'Glisse pour valider la série ' + (nextUndone + 1)} onDone={() => validate(nextUndone)} />}

      {sheet && (
        <Sheet onClose={() => setSheet(false)}>
          <span className="kick">Conseil</span>
          <h2 style={{ marginTop: 8 }}>{name}</h2>
          <p className="mut" style={{ marginTop: 4 }}>{info.m}</p>
          <p style={{ marginTop: 12, fontSize: 17, fontWeight: 700 }}>{info.c}</p>
          {info.a && <p className="mut" style={{ marginTop: 12, fontSize: 14 }}>Alternative : {info.a}</p>}
          <VideoField k={key} name={name} />
        </Sheet>
      )}

      {chg === 'menu' && (
        <Sheet onClose={() => setChg(null)}>
          <span className="kick">Changer d'exercice</span>
          <h2 style={{ marginTop: 8 }}>{name}</h2>
          <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
            {e.orig && <button className="btn block" onClick={back}>Revenir à {EX[e.orig].n}</button>}
            {alt && (
              <button className="case" onClick={useAlt} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 6, textAlign: 'left', border: '2px solid var(--red)' }}>
                <span style={{ background: 'var(--ink)' }}><Picto ex={alt} width={72} /></span>
                <span style={{ flex: 1 }}><span className="caps red" style={{ display: 'block' }}>Alternative conseillée</span><b>{EX[alt].n}</b></span>
                <Ic n="right" />
              </button>
            )}
            <button className="btn ghost block" onClick={() => setChg('cat')}><Ic n="search" />Choisir dans le catalogue</button>
          </div>
          <p className="mut" style={{ fontSize: 13, marginTop: 12 }}>Les charges sont suivies à part pour chaque exercice.</p>
        </Sheet>
      )}
      {chg === 'cat' && <ExPicker current={e.id} allowOnce onClose={() => setChg(null)} onPick={pickOther} />}
    </>
  );
}

function VideoField({ k, name }: { k: string; name: string }) {
  const v = useLiveQuery(() => db.videos.get(k), [k]);
  const [url, setUrl] = useState('');
  useEffect(() => { setUrl(v?.url || ''); }, [v]);
  return (
    <label className="fld">
      <span>Ton lien vidéo (sinon recherche YouTube « {name} »)</span>
      <input type="url" inputMode="url" value={url} placeholder="https://youtube.com/shorts/…" onChange={(e) => setUrl(e.target.value)}
        onBlur={() => (url.trim() ? db.videos.put({ exerciseKey: k, url: url.trim() }) : db.videos.delete(k))} />
    </label>
  );
}

/** Bande rouge à glisser du pouce ; un appui long fonctionne aussi pour l'accessibilité clavier */
function Swipe({ label, onDone }: { label: string; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const st = useRef<{ x0: number; max: number } | null>(null);
  const down = (ev: React.PointerEvent) => {
    const w = ref.current!.clientWidth - 58;
    st.current = { x0: ev.clientX, max: w };
    (ev.target as Element).setPointerCapture(ev.pointerId);
  };
  const move = (ev: React.PointerEvent) => { if (st.current) setX(Math.max(0, Math.min(st.current.max, ev.clientX - st.current.x0))); };
  const up = () => {
    if (st.current && x > st.current.max * 0.7) onDone();
    st.current = null; setX(0);
  };
  return (
    <div ref={ref} className="swipe" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      role="button" tabIndex={0} aria-label={label} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDone(); } }}>
      <span className="lbl" style={{ opacity: 1 - x / 200 }}>{label}</span>
      <span className={'knob' + (x === 0 ? ' nudge' : '')} style={{ transform: x ? 'translateX(' + x + 'px)' : undefined, transition: x ? 'none' : 'transform .2s' }}><Ic n="right" s={26} w={3} /></span>
    </div>
  );
}

function CardioPage({ live }: { live: LiveSession }) {
  const [free, setFree] = useState(false);
  const c = live.cardio;
  const set = (p: Partial<LiveSession['cardio']>) => saveLive({ ...live, cardio: { ...c, ...p } });
  const go = () => { unlockAudio(); startRest(c.minutes * 60, c.machine + ' · ' + c.minutes + ' min', 'cardio'); };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="paper tone cut-b" style={{ padding: '18px 16px 34px' }}>
        <span className="kick">Cardio de fin</span>
        <h2 className="d" style={{ fontSize: 34, lineHeight: 1, marginTop: 10 }}>{c.machine.toUpperCase()}</h2>
        <p style={{ fontWeight: 700, marginTop: 6 }}>Un rythme où tu peux encore parler.</p>
        {c.done > 0 && <p style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10, fontWeight: 900 }}><Stamp t="済" size={36} /> {c.done} min faites</p>}
      </div>
      <p className="caps mut">Machine</p>
      <div className="chips">
        {(['Vélo', 'Rameur'] as const).map((m) => <button key={m} className={'chip' + (c.machine === m ? ' on' : '')} onClick={() => set({ machine: m })}>{m}</button>)}
      </div>
      <p className="caps mut">Durée</p>
      <div className="chips">
        {[15, 20, 30, 40, 45].map((m) => <button key={m} className={'chip' + (!free && c.minutes === m ? ' on' : '')} onClick={() => { setFree(false); set({ minutes: m }); }}>{m} min</button>)}
        <button className={'chip' + (free ? ' on' : '')} onClick={() => setFree(true)}>Libre</button>
      </div>
      {free && <Stepper label="Durée libre en minutes" value={c.minutes} step={5} min={5} onChange={(v) => set({ minutes: v })} fmt={(v) => v + ' min'} />}
      <button className="btn block" onClick={go}><Ic n="play" s={18} />Lancer {c.minutes} min</button>
      {c.done === 0 && <button className="link" style={{ color: 'var(--mut)' }} onClick={() => set({ done: c.minutes })}>Déjà fait sans chrono : noter {c.minutes} min</button>}
    </div>
  );
}
