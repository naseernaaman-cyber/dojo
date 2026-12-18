// Petits éléments partagés : icônes au trait, navigation, feuille du bas, SFX, toast.
import { useEffect, useState, type ReactNode } from 'react';

export type Tab = 'today' | 'seance' | 'repas' | 'progres';

const ICONS: Record<string, ReactNode> = {
  today: <><rect x="3" y="5" width="18" height="16" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  seance: <path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12" />,
  repas: <><path d="M5 3v8a3 3 0 0 0 6 0V3M8 3v18" /><path d="M17 21V3c-2 1-3 4-3 8h3" /></>,
  progres: <path d="M3 20h18M5 16l5-6 4 3 6-8" />,
  play: <path d="M7 4l13 8-13 8z" />,
  swap: <path d="M4 8h13l-3-3M20 16H7l3 3" />,
  video: <><rect x="3" y="6" width="13" height="12" /><path d="M16 10l5-3v10l-5-3" /></>,
  close: <path d="M5 5l14 14M19 5L5 19" />,
  left: <path d="M15 4l-8 8 8 8" />,
  right: <path d="M9 4l8 8-8 8" />,
  plus: <path d="M12 4v16M4 12h16" />,
  minus: <path d="M4 12h16" />,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></>,
  check: <path d="M4 12.5l5 5L20 6.5" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></>,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14" />,
  edit: <path d="M4 20h4L20 8l-4-4L4 16z" />
};
export function Ic({ n, s = 22, w = 2.2 }: { n: keyof typeof ICONS | string; s?: number; w?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">{ICONS[n]}</svg>;
}

const NAV: [Tab, string][] = [['today', "Aujourd'hui"], ['seance', 'Séance'], ['repas', 'Repas'], ['progres', 'Progrès']];
export function Nav({ tab, go }: { tab: Tab; go: (t: Tab) => void }) {
  return (
    <nav className="nav" aria-label="Navigation principale"><div>
      {NAV.map(([t, label]) => (
        <a key={t} href={'#' + t} className={tab === t ? 'on' : ''} aria-current={tab === t ? 'page' : undefined} aria-label={label}
          onClick={(e) => { e.preventDefault(); go(t); }}>
          <Ic n={t} />{tab === t && <span>{label}</span>}
        </a>
      ))}
    </div></nav>
  );
}

export function Sheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="ov" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

/* SFX : onomatopée géante (ドン! / よし! / 完) déclenchée de n'importe où */
let sfxSet: ((s: { t: string; k: number } | null) => void) | null = null;
export const sfx = (t: string) => sfxSet?.({ t, k: Date.now() });
export function SfxLayer() {
  const [s, set] = useState<{ t: string; k: number } | null>(null);
  useEffect(() => { sfxSet = set; return () => { sfxSet = null; }; }, []);
  useEffect(() => { if (!s) return; const id = setTimeout(() => set(null), 850); return () => clearTimeout(id); }, [s]);
  return s ? <div key={s.k} className="sfx" aria-hidden="true">{s.t}</div> : null;
}

/* Toast avec action « Annuler » */
let toastSet: ((t: { msg: string; undo?: () => void; k: number } | null) => void) | null = null;
export const toast = (msg: string, undo?: () => void) => toastSet?.({ msg, undo, k: Date.now() });
export function ToastLayer() {
  const [t, set] = useState<{ msg: string; undo?: () => void; k: number } | null>(null);
  useEffect(() => { toastSet = set; return () => { toastSet = null; }; }, []);
  useEffect(() => { if (!t) return; const id = setTimeout(() => set(null), 3500); return () => clearTimeout(id); }, [t]);
  if (!t) return null;
  return (
    <div className="toast" role="status">
      <span>{t.msg}</span>
      {t.undo && <button className="link" style={{ color: 'var(--red)' }} onClick={() => { t.undo!(); set(null); }}>Annuler</button>}
    </div>
  );
}

export function Stamp({ t, size = 44, anim = false, style }: { t: string; size?: number; anim?: boolean; style?: React.CSSProperties }) {
  return <span className={'stamp' + (anim ? ' in' : '')} style={{ width: size, height: size, fontSize: size * 0.5, ...style }} aria-hidden="true">{t}</span>;
}

/** Stepper ± sans clavier */
export function Stepper({ value, onChange, step, min = 0, fmt, label }: { value: number; onChange: (v: number) => void; step: number; min?: number; fmt: (v: number) => string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', flex: 1 }} role="group" aria-label={label}>
      <button className="icon-btn step" aria-label={label + ' moins'} onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))}><Ic n="minus" s={18} /></button>
      <span className="d num" style={{ flex: 1, minWidth: 34, textAlign: 'center', fontSize: 18 }}>{fmt(value)}</span>
      <button className="icon-btn step" aria-label={label + ' plus'} onClick={() => onChange(+(value + step).toFixed(2))}><Ic n="plus" s={18} /></button>
    </div>
  );
}
