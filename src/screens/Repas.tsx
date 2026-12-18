// Écran Repas : jour par jour, ajout en un appui, bibliothèque, ghee, plats perso.
import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type FoodRow, type MealItem } from '../lib/db';
import { CAT, GHEE, LIB, QUICK_DEFAULT, norm, type Cat } from '../lib/foods';
import { totals, useSettings } from '../lib/logic';
import { addD, capsDate, fr, today } from '../lib/dates';
import { Ic, Sheet, toast } from '../components/ui';

function useFoods() {
  const custom = useLiveQuery(() => db.foods.toArray(), [], []);
  return useMemo(() => {
    const over = new Map(custom.map((f) => [f.id, f]));
    const base: FoodRow[] = LIB.map((f) => over.get(f.id) || f);
    return base.concat(custom.filter((f) => !LIB.some((l) => l.id === f.id)));
  }, [custom]);
}

const PERIODS: [string, number][] = [['Matin', 11], ['Midi', 15], ['Goûter', 18], ['Soir', 24]];
const periodOf = (at: number) => { const h = new Date(at).getHours(); return PERIODS.findIndex(([, max]) => h < max); };
const hhmm = (at: number) => { const d = new Date(at); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };

async function addMeal(f: FoodRow, date: string, qty = 1) {
  const id = await db.meals.add({ date, foodId: f.id, name: f.name, portion: f.portion, kcal: f.kcal, prot: f.prot, qty, ghee: 0, at: Date.now() });
  toast('+ ' + f.name, () => db.meals.delete(id));
}

export default function Repas() {
  const st = useSettings();
  const [date, setDate] = useState(today());
  const items = useLiveQuery(() => db.meals.where('date').equals(date).sortBy('at'), [date], []);
  // historique sans aujourd'hui : les tuiles ne bougent pas sous le doigt
  const recent = useLiveQuery(() => db.meals.where('date').between(addD(today(), -30), today()).toArray(), [], []);
  const foods = useFoods();
  const [lib, setLib] = useState(false);
  const [edit, setEdit] = useState<MealItem | null>(null);
  const [pick, setPick] = useState<FoodRow | null>(null);

  const t = totals(items);
  const left = st.kcal - t.kcal;
  const pct = Math.min(1, t.kcal / st.kcal);
  const isToday = date === today();

  // « En un appui » : les plats les plus fréquents du mois, sinon une sélection de départ
  const quick = useMemo(() => {
    const cnt = new Map<string, number>();
    recent.forEach((m) => cnt.set(m.foodId, (cnt.get(m.foodId) || 0) + 1));
    const ids = [...cnt.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
    QUICK_DEFAULT.forEach((id) => { if (!ids.includes(id)) ids.push(id); });
    return ids.map((id) => foods.find((f) => f.id === id)).filter(Boolean).slice(0, 6) as FoodRow[];
  }, [recent, foods]);

  const groups = PERIODS.map(([n], i) => ({ n, list: items.filter((m) => periodOf(m.at) === i) })).filter((g) => g.list.length);

  return (
    <div className="screen">
      {/* navigation de jour */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button className="icon-btn" onClick={() => setDate(addD(date, -1))} aria-label="Jour précédent"><Ic n="left" /></button>
        <button className="d" style={{ fontSize: 17, minHeight: 44 }} onClick={() => setDate(today())}>{isToday ? "AUJOURD'HUI" : capsDate(date)}</button>
        <button className="icon-btn" onClick={() => setDate(addD(date, 1))} disabled={isToday} style={{ opacity: isToday ? .3 : 1 }} aria-label="Jour suivant"><Ic n="right" /></button>
      </div>

      {/* case héros : trame rouge = ce qui est mangé */}
      <div className="paper cut-b" style={{ position: 'relative', padding: '16px 16px 40px', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: (pct * 100) + '%', backgroundImage: 'radial-gradient(var(--red) 1.6px,transparent 2px)', backgroundSize: '7px 7px', opacity: .55, transition: 'width .8s' }} aria-hidden="true" />
        <div style={{ position: 'relative' }}>
          <p className="caps" style={{ color: left < 0 ? 'var(--red)' : '#555' }}>{left < 0 ? 'kcal de trop' : 'kcal restantes'}</p>
          <p className="d num mis" style={{ fontSize: 64, lineHeight: 1 }}>{fr(Math.abs(left))}</p>
          <p style={{ fontWeight: 900, marginTop: 6 }}>{fr(t.kcal)} / {fr(st.kcal)} kcal · <span style={{ color: t.prot >= st.prot ? 'var(--red)' : undefined }}>{fr(t.prot)} / {st.prot} g protéines</span></p>
        </div>
      </div>

      <p className="caps mut" style={{ marginTop: 4 }}>En un appui</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
        {quick.map((f) => (
          <button key={f.id} className="case" style={{ minHeight: 76, padding: '8px', textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '2px solid var(--line)' }}
            onClick={() => addMeal(f, date)} aria-label={'Ajouter ' + f.name}>
            <b style={{ fontSize: 13, lineHeight: 1.2 }}>{f.name}</b>
            <span className="d num" style={{ fontSize: 15, color: 'var(--red2)' }}>+{f.kcal}</span>
          </button>
        ))}
      </div>

      <button className="btn ghost block" style={{ justifyContent: 'flex-start', marginTop: 2 }} onClick={() => setLib(true)}><Ic n="search" />Chercher un plat…</button>

      {/* ticket */}
      {items.length > 0 ? (
        <div className="paper" style={{ padding: '14px 14px 18px', position: 'relative', WebkitMaskImage: 'radial-gradient(circle 6px at 6px 50%, transparent 5.5px, #000 6px)', }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '2px dashed rgba(12,12,12,.35)', paddingBottom: 8 }}>
            <span className="d" style={{ fontSize: 18 }}>JOURNAL</span>
            <span className="caps" style={{ color: '#555' }}>{capsDate(date)}</span>
          </div>
          {groups.map((g) => (
            <div key={g.n} style={{ marginTop: 10 }}>
              <p className="caps" style={{ color: 'var(--red)' }}>{g.n} · {hhmm(g.list[0].at)}</p>
              {g.list.map((m) => (
                <button key={m.id} onClick={() => setEdit(m)} style={{ width: '100%', display: 'flex', alignItems: 'baseline', gap: 6, minHeight: 40, textAlign: 'left', color: 'var(--ink)' }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>{m.qty !== 1 ? fr(m.qty, 1) + ' × ' : ''}{m.name}{m.ghee ? ' + ' + m.ghee + ' ghee' : ''}</span>
                  <span style={{ flex: 1, borderBottom: '2px dotted rgba(12,12,12,.35)', transform: 'translateY(-4px)' }} />
                  <span className="d num">{fr(m.qty * m.kcal + m.ghee * GHEE)}</span>
                </button>
              ))}
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px dashed rgba(12,12,12,.35)', marginTop: 10, paddingTop: 8 }}>
            <span className="d">TOTAL</span><span className="d num">{fr(t.kcal)} kcal · {fr(t.prot)} g</span>
          </div>
        </div>
      ) : (
        <div className="case tone-ink" style={{ padding: 18, textAlign: 'center' }}>
          <p className="d" style={{ fontSize: 18 }}>Page blanche.</p>
          <p className="mut" style={{ fontSize: 14, marginTop: 4 }}>Touche un plat ci-dessus pour l'ajouter.</p>
        </div>
      )}

      {lib && <Library foods={foods} onClose={() => setLib(false)} onPick={(f) => { setLib(false); setPick(f); }} />}
      {pick && <QtySheet f={pick} onClose={() => setPick(null)} onAdd={(q) => { addMeal(pick, date, q); setPick(null); }} />}
      {edit && <EditSheet m={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function Library({ foods, onClose, onPick }: { foods: FoodRow[]; onClose: () => void; onPick: (f: FoodRow) => void }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Cat | 'all'>('all');
  const [create, setCreate] = useState(false);
  const list = foods.filter((f) => (cat === 'all' || f.cat === cat) && (!q || norm(f.name).includes(norm(q))));
  if (create) return <FoodForm onClose={onClose} onSaved={onPick} />;
  return (
    <Sheet onClose={onClose}>
      <h2>Bibliothèque</h2>
      <label className="fld"><span className="sr">Rechercher</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="karahi, naan, tacos…" /></label>
      <div className="chips" style={{ marginTop: 10 }}>
        <button className={'chip' + (cat === 'all' ? ' on' : '')} onClick={() => setCat('all')}>Tout</button>
        {(Object.keys(CAT) as Cat[]).map((c) => <button key={c} className={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}>{CAT[c]}</button>)}
      </div>
      <div style={{ marginTop: 8 }}>
        {list.map((f) => (
          <button key={f.id} onClick={() => onPick(f)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, minHeight: 56, borderBottom: '1px solid var(--line)', textAlign: 'left' }}>
            <span style={{ flex: 1 }}><b style={{ display: 'block', fontSize: 15 }}>{f.name}</b><span className="mut" style={{ fontSize: 13 }}>{f.portion} · {fr(f.prot, 1)} g prot.</span></span>
            <span className="d num">{f.kcal}</span>
          </button>
        ))}
        {!list.length && <p className="mut" style={{ padding: '14px 0' }}>Rien trouvé.</p>}
      </div>
      <button className="btn ghost block" style={{ marginTop: 12 }} onClick={() => setCreate(true)}><Ic n="plus" />Créer un plat perso</button>
    </Sheet>
  );
}

function QtySheet({ f, onClose, onAdd }: { f: FoodRow; onClose: () => void; onAdd: (q: number) => void }) {
  const [q, setQ] = useState(1);
  return (
    <Sheet onClose={onClose}>
      <h2>{f.name}</h2>
      <p className="mut" style={{ marginTop: 4 }}>{f.portion} · {f.kcal} kcal · {fr(f.prot, 1)} g</p>
      <div className="qty">
        <button onClick={() => setQ(Math.max(0.5, q - 0.5))} aria-label="Moins une demi-portion">−</button>
        <b className="num">{fr(q, q % 1 ? 1 : 0)}</b>
        <button onClick={() => setQ(q + 0.5)} aria-label="Plus une demi-portion">+</button>
      </div>
      <p style={{ textAlign: 'center', fontWeight: 900, marginTop: 8 }}>{fr(q * f.kcal)} kcal · {fr(q * f.prot, 1)} g</p>
      <button className="btn block" style={{ marginTop: 16 }} onClick={() => onAdd(q)}>Ajouter</button>
    </Sheet>
  );
}

function EditSheet({ m, onClose }: { m: MealItem; onClose: () => void }) {
  const [x, setX] = useState(m);
  const save = async () => { await db.meals.put(x); onClose(); };
  const del = async () => { await db.meals.delete(m.id!); onClose(); toast('Supprimé : ' + m.name, () => db.meals.add(m)); };
  return (
    <Sheet onClose={onClose}>
      <h2>{x.name}</h2>
      <p className="mut" style={{ marginTop: 4 }}>{x.portion}</p>
      <div className="qty">
        <button onClick={() => setX({ ...x, qty: Math.max(0.5, x.qty - 0.5) })} aria-label="Moins une demi-portion">−</button>
        <b className="num">{fr(x.qty, x.qty % 1 ? 1 : 0)}</b>
        <button onClick={() => setX({ ...x, qty: x.qty + 0.5 })} aria-label="Plus une demi-portion">+</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 14 }}>
        <button className="stamp" style={{ width: 'auto', height: 'auto', padding: '10px 14px', fontSize: 15, transform: 'rotate(-4deg)', minHeight: 44 }} onClick={() => setX({ ...x, ghee: x.ghee + 1 })}>+ GHEE / HUILE · {GHEE}</button>
        {x.ghee > 0 && <button className="link" style={{ color: 'var(--mut)' }} onClick={() => setX({ ...x, ghee: x.ghee - 1 })}>− 1 ({x.ghee})</button>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <label className="fld"><span>kcal / portion</span><input type="number" inputMode="numeric" value={x.kcal} onChange={(e) => setX({ ...x, kcal: +e.target.value || 0 })} /></label>
        <label className="fld"><span>protéines (g)</span><input type="number" inputMode="decimal" value={x.prot} onChange={(e) => setX({ ...x, prot: +e.target.value.replace(',', '.') || 0 })} /></label>
      </div>
      <p style={{ textAlign: 'center', fontWeight: 900, marginTop: 12 }}>{fr(x.qty * x.kcal + x.ghee * GHEE)} kcal · {fr(x.qty * x.prot, 1)} g</p>
      <button className="btn block" style={{ marginTop: 14 }} onClick={save}>Enregistrer</button>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
        <button className="link" style={{ color: 'var(--mut)' }} onClick={async () => { await db.foods.put({ id: x.foodId, name: x.name, portion: x.portion, kcal: x.kcal, prot: x.prot, cat: (LIB.find((l) => l.id === x.foodId)?.cat || 'me'), custom: true }); toast('Valeurs du plat mises à jour.'); }}>Garder ces valeurs pour ce plat</button>
        <button className="link" onClick={del}><Ic n="trash" s={18} /> Supprimer</button>
      </div>
    </Sheet>
  );
}

function FoodForm({ onClose, onSaved }: { onClose: () => void; onSaved: (f: FoodRow) => void }) {
  const [f, setF] = useState({ name: '', portion: '1 portion', kcal: '', prot: '' });
  const ok = f.name.trim() && +f.kcal > 0;
  const save = async () => {
    const row: FoodRow = { id: 'me-' + Date.now(), name: f.name.trim(), portion: f.portion.trim() || '1 portion', kcal: +f.kcal, prot: +f.prot.replace(',', '.') || 0, cat: 'me', custom: true };
    await db.foods.put(row); onSaved(row);
  };
  return (
    <Sheet onClose={onClose}>
      <span className="kick">Mes plats</span>
      <h2 style={{ marginTop: 8 }}>Nouveau plat</h2>
      <label className="fld"><span>Nom</span><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Karahi de maman" /></label>
      <label className="fld"><span>Portion</span><input value={f.portion} onChange={(e) => setF({ ...f, portion: e.target.value })} /></label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <label className="fld"><span>kcal</span><input type="number" inputMode="numeric" value={f.kcal} onChange={(e) => setF({ ...f, kcal: e.target.value })} /></label>
        <label className="fld"><span>Protéines (g)</span><input type="number" inputMode="decimal" value={f.prot} onChange={(e) => setF({ ...f, prot: e.target.value })} /></label>
      </div>
      <button className="btn block" style={{ marginTop: 16 }} disabled={!ok} onClick={save}>Créer et ajouter</button>
    </Sheet>
  );
}

