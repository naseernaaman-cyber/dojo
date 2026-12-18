// Catalogue d'exercices : parcourir, choisir un remplaçant, créer un exercice perso.
import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getKV, setKV } from '../lib/db';
import { EX, videoSearch } from '../lib/program';
import { ANIMS, GRP, allIds, type CustomEx, type Grp } from '../lib/catalog';
import { norm } from '../lib/foods';
import Picto from './Picto';
import { Ic, Sheet, toast } from './ui';

type Props = {
  onClose: () => void;
  /** absent = simple consultation du catalogue */
  onPick?: (id: string, scope: 'once' | 'always') => void;
  current?: string;
  /** propose « seulement aujourd'hui » en plus de « pour toutes les séances » */
  allowOnce?: boolean;
};

export default function ExPicker({ onClose, onPick, current, allowOnce }: Props) {
  const [q, setQ] = useState('');
  const [g, setG] = useState<Grp | 'all'>((current && (EX[current]?.g as Grp)) || 'all');
  const [sel, setSel] = useState<string | null>(null);
  const [create, setCreate] = useState(false);
  const customs = useLiveQuery(() => db.customEx.toArray(), [], []);
  const ids = useMemo(() => allIds().filter((id) => id !== current && (g === 'all' || EX[id].g === g) && (!q || norm(EX[id].n + ' ' + EX[id].m).includes(norm(q))))
    .sort((a, b) => EX[a].n.localeCompare(EX[b].n, 'fr')), [q, g, current, customs]); // eslint-disable-line

  if (create) return <ExForm onClose={() => setCreate(false)} defaultG={g === 'all' ? 'pec' : g} onSaved={(id) => { setCreate(false); setSel(id); }} />;

  return (
    <Sheet onClose={onClose}>
      <span className="kick">{onPick ? 'Remplacer' : 'Catalogue'}</span>
      <h2 style={{ marginTop: 8 }}>{onPick && current ? 'À la place de ' + EX[current].n : 'Tous les exercices'}</h2>
      <label className="fld"><span className="sr">Rechercher un exercice</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="presse, curl, tirage…" /></label>
      <div className="chips" style={{ marginTop: 10 }}>
        <button className={'chip' + (g === 'all' ? ' on' : '')} onClick={() => setG('all')}>Tout</button>
        {(Object.keys(GRP) as Grp[]).map((k) => <button key={k} className={'chip' + (g === k ? ' on' : '')} onClick={() => setG(k)}>{GRP[k]}</button>)}
      </div>
      <div style={{ marginTop: 8 }}>
        {ids.map((id) => {
          const x = EX[id], open = sel === id;
          return (
            <div key={id} style={{ borderBottom: '1px solid var(--line)' }}>
              <button onClick={() => setSel(open ? null : id)} aria-expanded={open} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, minHeight: 60, textAlign: 'left' }}>
                <span style={{ background: 'var(--p2)', flex: 'none' }}><Picto ex={id} width={60} still /></span>
                <span style={{ flex: 1 }}>
                  <b style={{ display: 'block', fontSize: 15 }}>{x.n}{x.custom ? ' ·  perso' : ''}</b>
                  <span className="mut" style={{ fontSize: 13 }}>{x.m}</span>
                </span>
              </button>
              {open && <Detail id={id} onPick={onPick} allowOnce={allowOnce} />}
            </div>
          );
        })}
        {!ids.length && <p className="mut" style={{ padding: '14px 0' }}>Aucun exercice trouvé. Crée-le ci-dessous.</p>}
      </div>
      <button className="btn ghost block" style={{ marginTop: 12 }} onClick={() => setCreate(true)}><Ic n="plus" />Créer un exercice</button>
    </Sheet>
  );
}

function Detail({ id, onPick, allowOnce }: { id: string; onPick?: Props['onPick']; allowOnce?: boolean }) {
  const x = EX[id];
  const video = useLiveQuery(() => db.videos.get(id), [id]);
  return (
    <div style={{ padding: '4px 0 14px' }}>
      <div style={{ background: 'var(--ink)', display: 'flex', justifyContent: 'center', border: '2px solid var(--line)' }}><Picto ex={id} width={220} /></div>
      <p style={{ marginTop: 10, fontWeight: 700 }}>{x.c}</p>
      <a className="link" href={video?.url || videoSearch(x.n)} target="_blank" rel="noopener"><Ic n="video" s={18} />&nbsp;Voir en vidéo</a>
      {x.custom && <button className="link" style={{ color: 'var(--mut)', marginLeft: 16 }} onClick={async () => { if (confirm('Supprimer « ' + x.n + ' » du catalogue ?')) { await db.customEx.delete(id); const s = await getKV<Record<string, string>>('swaps', {}); for (const k in s) if (s[k] === id) delete s[k]; await setKV('swaps', s); toast('Exercice supprimé.'); } }}><Ic n="trash" s={16} />&nbsp;Supprimer</button>}
      {onPick && (
        <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
          <button className="btn block" onClick={() => onPick(id, 'always')}>Le mettre dans le programme</button>
          {allowOnce && <button className="btn ghost block" onClick={() => onPick(id, 'once')}>Seulement pour cette séance</button>}
        </div>
      )}
    </div>
  );
}

function ExForm({ onClose, onSaved, defaultG }: { onClose: () => void; onSaved: (id: string) => void; defaultG: Grp }) {
  const [f, setF] = useState({ n: '', m: '', c: '', g: defaultG, p: ANIMS[0][0], t: false, url: '' });
  const save = async () => {
    const id = 'cx' + Date.now().toString(36);
    const row: CustomEx = { id, n: f.n.trim(), m: f.m.trim() || GRP[f.g], c: f.c.trim() || 'Mouvement contrôlé, descente lente.', g: f.g, p: f.p, ...(f.t ? { t: 1 as const } : {}) };
    await db.customEx.put(row);
    if (f.url.trim()) await db.videos.put({ exerciseKey: id, url: f.url.trim() });
    toast('Exercice ajouté au catalogue.');
    onSaved(id);
  };
  return (
    <Sheet onClose={onClose}>
      <span className="kick">Nouvel exercice</span>
      <h2 style={{ marginTop: 8 }}>Ajouter au catalogue</h2>
      <label className="fld"><span>Nom</span><input value={f.n} onChange={(e) => setF({ ...f, n: e.target.value })} placeholder="Ex. : Rowing Hammer Strength haut" /></label>
      <label className="fld"><span>Muscles</span><input value={f.m} onChange={(e) => setF({ ...f, m: e.target.value })} placeholder="Ex. : Haut du dos" /></label>
      <p className="caps mut" style={{ marginTop: 14 }}>Groupe</p>
      <div className="chips" style={{ marginTop: 6, flexWrap: 'wrap' }}>
        {(Object.keys(GRP) as Grp[]).map((k) => <button key={k} className={'chip' + (f.g === k ? ' on' : '')} onClick={() => setF({ ...f, g: k })}>{GRP[k]}</button>)}
      </div>
      <p className="caps mut" style={{ marginTop: 14 }}>Animation la plus proche</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6, marginTop: 6 }}>
        {ANIMS.map(([p, label]) => (
          <button key={p} onClick={() => setF({ ...f, p })} aria-pressed={f.p === p} style={{ border: '2px solid ' + (f.p === p ? 'var(--red)' : 'var(--line)'), background: 'var(--ink)', padding: 2 }}>
            <PatPreview p={p} active={f.p === p} />
            <span style={{ display: 'block', fontSize: 11, fontWeight: 700, padding: '2px 0 4px', color: f.p === p ? 'var(--paper)' : 'var(--mut)' }}>{label}</span>
          </button>
        ))}
      </div>
      <label className="fld"><span>Conseil d'exécution (celui du coach)</span><input value={f.c} onChange={(e) => setF({ ...f, c: e.target.value })} placeholder="Ex. : coudes serrés, 1 s en haut" /></label>
      <label className="fld"><span>Lien vidéo (facultatif)</span><input type="url" inputMode="url" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://youtube.com/shorts/…" /></label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, minHeight: 44, fontWeight: 700 }}>
        <input type="checkbox" checked={f.t} onChange={(e) => setF({ ...f, t: e.target.checked })} style={{ width: 22, height: 22, accentColor: '#e5262e' }} />
        Se compte en secondes (gainage…)
      </label>
      <button className="btn block" style={{ marginTop: 16 }} disabled={!f.n.trim()} onClick={save}>Ajouter</button>
    </Sheet>
  );
}

/** Aperçu d'une animation (via un exercice qui l'utilise) */
function PatPreview({ p, active }: { p: string; active: boolean }) {
  const id = allIds().find((x) => EX[x].p === p) || 'squat';
  return <Picto ex={id} width={96} still={!active} />;
}
