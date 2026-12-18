// Chrono de repos / cardio plein écran (V2). Le temps restant vient toujours de l'horodatage de fin.
import { useEffect, useRef, useState } from 'react';
import { getKV, setKV, type LiveSession, type Rest } from '../lib/db';
import { remaining, saveRest, useRest, vibrate } from '../lib/logic';
import { mmss } from '../lib/dates';
import { Ic, sfx } from './ui';

let actx: AudioContext | null = null;
/** À appeler sur un geste utilisateur pour autoriser le son */
export function unlockAudio() {
  try {
    if (!actx) actx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
  } catch { /* pas de son */ }
}
function beeps() {
  if (!actx) return;
  for (let i = 0; i < 3; i++) {
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.32;
    o.type = 'square'; o.frequency.value = 880; o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    o.start(t); o.stop(t + 0.25);
  }
}
async function notify(title: string, body: string) {
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const reg = await navigator.serviceWorker?.getRegistration();
    const opts = { body, tag: 'repos', renotify: true, vibrate: [600, 150, 600, 150, 600], icon: 'icon-192.png' } as NotificationOptions;
    if (reg) await reg.showNotification(title, opts); else new Notification(title, opts);
  } catch { /* rien */ }
}

const R = 140, C = 2 * Math.PI * R;

export default function RestTimer() {
  const rest = useRest();
  const [now, setNow] = useState(Date.now());
  const [flash, setFlash] = useState(false);
  const fired = useRef<number>(0);

  // horloge d'affichage
  useEffect(() => {
    if (!rest || rest.done) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    const vis = () => setNow(Date.now());
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis); };
  }, [rest]);

  // notification programmée si l'app passe en arrière-plan
  useEffect(() => {
    if (!rest || rest.paused || rest.done) return;
    const ms = rest.end - Date.now();
    if (ms <= 0) return;
    const id = setTimeout(() => { if (document.hidden) notify(rest.mode === 'cardio' ? 'Cardio terminé' : 'Repos terminé', 'Série suivante : ' + rest.label); }, ms);
    return () => clearTimeout(id);
  }, [rest]);

  const left = rest ? remaining(rest, now) : 0;

  // fin du chrono
  useEffect(() => {
    if (!rest || rest.done || rest.paused || left > 0 || fired.current === rest.end) return;
    fired.current = rest.end;
    vibrate([700, 150, 700, 150, 700]);
    beeps();
    setFlash(true); setTimeout(() => setFlash(false), 1600);
    sfx('よし!');
    if (document.hidden) notify(rest.mode === 'cardio' ? 'Cardio terminé' : 'Repos terminé', rest.label);
    (async () => {
      if (rest.mode === 'cardio') {
        const live = await getKV<LiveSession | null>('live', null);
        if (live) { live.cardio.done = Math.round(rest.total / 60); await setKV('live', live); }
      }
      await saveRest({ ...rest, done: true, mini: false });
      setTimeout(async () => { const r = await getKV<Rest | null>('rest', null); if (r && r.end === rest.end) saveRest(null); }, 2600);
    })();
  }, [rest, left]);

  if (!rest) return null;
  const cardio = rest.mode === 'cardio';
  const frac = rest.total ? left / rest.total : 0;
  const tension = 1 - frac;
  const last5 = !rest.paused && !rest.done && left > 0 && left <= 5;

  const adj = (d: number) => {
    const l = Math.max(1, left + d);
    saveRest({ ...rest, end: Date.now() + l * 1000, left: l, total: Math.max(rest.total, l) });
  };
  const pause = () => rest.paused
    ? saveRest({ ...rest, paused: false, end: Date.now() + rest.left * 1000 })
    : saveRest({ ...rest, paused: true, left });
  const skip = async () => {
    if (cardio) {
      const live = await getKV<LiveSession | null>('live', null);
      const done = Math.round((rest.total - left) / 60);
      if (live && done > 0) { live.cardio.done = done; await setKV('live', live); }
    }
    saveRest(null);
  };

  if (rest.mini && !rest.done) {
    return (
      <button className="pill num" onClick={() => saveRest({ ...rest, mini: false })} aria-label="Rouvrir le chrono">
        <span style={{ display: 'inline-block', transform: 'skewX(10deg)' }}>{cardio ? 'CARDIO' : 'REPOS'} {mmss(left)}</span>
      </button>
    );
  }

  return (
    <div className={'rest' + (flash ? ' flash' : '')} role="timer" aria-live="off">
      <div className="speed-wrap" aria-hidden="true">
        <div className="speed" style={{ animationDuration: '70s', opacity: 0.06 + 0.08 * tension }} />
        <div className="speed" style={{ animationDuration: '9s', opacity: 0.3 * tension * tension }} />
      </div>
      {/* bande verticale */}
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 46, background: cardio ? 'var(--paper)' : 'var(--red)', color: cardio ? 'var(--ink)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="d" style={{ writingMode: 'vertical-rl', fontSize: 22, letterSpacing: '.3em' }}>{cardio ? 'CARDIO' : 'REPOS'}</span>
      </div>
      <div className={last5 ? 'shake' : ''} style={{ position: 'absolute', left: 46, right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', padding: 'calc(var(--safe-t) + 14px) 14px calc(var(--safe-b) + 16px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div>
            <p className="caps mut">{cardio ? 'Rythme conversation' : 'Ensuite'}</p>
            <p style={{ fontWeight: 900, fontSize: 16, lineHeight: 1.25 }}>{rest.label}</p>
          </div>
          <button className="icon-btn" onClick={() => saveRest({ ...rest, mini: true })} aria-label="Réduire le chrono"><Ic n="minus" /></button>
        </div>

        <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg viewBox="0 0 320 320" style={{ width: 'min(78vw,320px)', height: 'auto' }} aria-hidden="true">
            <circle cx="160" cy="160" r={R} fill="none" stroke="var(--p3)" strokeWidth="4" />
            <circle cx="160" cy="160" r={R} fill="none" stroke={cardio ? 'var(--paper)' : 'var(--red)'} strokeWidth="10"
              strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform="rotate(-90 160 160)" style={{ transition: 'stroke-dashoffset .2s linear' }} />
          </svg>
          <div style={{ position: 'absolute', textAlign: 'center' }}>
            {rest.done
              ? <span className="d" style={{ fontSize: 64, color: 'var(--red)' }}>GO!</span>
              : last5
                ? <span key={Math.ceil(left)} className="d num beat mis" style={{ display: 'inline-block', fontSize: 150, lineHeight: 1 }}>{Math.ceil(left)}</span>
                : <span className="d num mis" style={{ fontSize: 96, lineHeight: 1, letterSpacing: '-.02em' }}>{mmss(left)}</span>}
            {rest.paused && <p className="caps red" style={{ marginTop: 6 }}>En pause</p>}
          </div>
        </div>

        {/* bulle */}
        <div style={{ position: 'relative', background: 'var(--paper)', color: 'var(--ink)', padding: '12px 14px', fontWeight: 900, fontSize: 15, borderRadius: '18px 18px 18px 4px', marginBottom: 18 }}>
          {rest.quote}
          <span style={{ position: 'absolute', left: 14, bottom: -10, width: 0, height: 0, borderLeft: '10px solid var(--paper)', borderBottom: '10px solid transparent' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr 1fr', gap: 8 }}>
          <button className="btn ghost" onClick={() => adj(-15)} aria-label="Moins 15 secondes">−15 s</button>
          <button className="btn" onClick={pause}>{rest.paused ? 'Reprendre' : 'Pause'}</button>
          <button className="btn ghost" onClick={() => adj(15)} aria-label="Plus 15 secondes">+15 s</button>
        </div>
        <button className="btn paper-btn block" style={{ marginTop: 10 }} onClick={skip}>{cardio ? 'Terminer le cardio' : 'Passer le repos'}</button>
      </div>
    </div>
  );
}
