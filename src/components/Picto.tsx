// Pictogramme animé d'un exercice (moteur design/pictos.js), dessiné en SVG direct pour rester fluide.
import { useEffect, useRef } from 'react';
import * as E from '../lib/pictos';
import { patOf } from '../lib/catalog';
const { picto, tempo, PERIOD } = E;
const PATS = E.PATS as Record<string, { con: string }>;

const RM = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function svgFor(ex: string, ph: number) {
  const p = patOf(ex);
  const key = PATS[p] ? p : 'squat';
  const r = picto(key, tempo(PATS[key].con, ph));
  return '<g transform="' + r.tf + '"><polyline points="' + r.trail + '" fill="none" stroke="#e5262e" stroke-opacity=".55" stroke-width="' + r.tw + '" stroke-dasharray="2 2.5"/>' +
    r.paths.map((q: { d: string; f: string; s: string; w: number; o: number }) => '<path d="' + q.d + '" fill="' + q.f + '" stroke="' + q.s + '" stroke-width="' + q.w + '" opacity="' + q.o + '" stroke-linecap="round" stroke-linejoin="round"/>').join('') + '</g>';
}

export default function Picto({ ex, width = 120, still = false }: { ex: string; width?: number; still?: boolean }) {
  const g = useRef<SVGGElement>(null);
  useEffect(() => {
    const el = g.current; if (!el) return;
    if (still || RM) { el.innerHTML = svgFor(ex, 0.3); return; }
    let raf = 0, last = 0;
    const loop = (ts: number) => {
      if (ts - last > 33) { last = ts; el.innerHTML = svgFor(ex, (ts / PERIOD) % 1); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ex, still]);
  return (
    <svg viewBox="0 0 120 96" width={width} height={width * 0.8} role="img" aria-label="Mouvement de l'exercice" style={{ display: 'block' }}>
      <g ref={g} />
    </svg>
  );
}
