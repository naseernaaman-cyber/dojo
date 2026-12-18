import { useEffect, useState } from 'react';
import Today from './screens/Today';
import Seance from './screens/Seance';
import Repas from './screens/Repas';
import Progres from './screens/Progres';
import RestTimer from './components/RestTimer';
import { Nav, SfxLayer, ToastLayer, type Tab } from './components/ui';
import { useLive } from './lib/logic';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './lib/db';
import { registerCustom } from './lib/catalog';

const TABS: Tab[] = ['today', 'seance', 'repas', 'progres'];
const fromHash = (): Tab => { const h = location.hash.slice(1) as Tab; return TABS.includes(h) ? h : 'today'; };

export default function App() {
  const [tab, setTab] = useState<Tab>(fromHash);
  const live = useLive();
  // exercices perso : ajoutés au catalogue avant l'affichage
  const customs = useLiveQuery(() => db.customEx.toArray(), []);
  if (customs) registerCustom(customs);
  useEffect(() => {
    const f = () => setTab(fromHash());
    addEventListener('hashchange', f); return () => removeEventListener('hashchange', f);
  }, []);
  // une séance en cours au réveil de l'app : on y retourne
  useEffect(() => { if (live) setTab((t) => (t === 'today' ? 'seance' : t)); }, [!!live]); // eslint-disable-line
  const go = (t: Tab) => { history.replaceState(null, '', '#' + t); setTab(t); scrollTo(0, 0); };
  const focus = tab === 'seance' && !!live;
  if (!customs) return null; // attend le catalogue perso pour ne rien afficher d'incomplet

  return (
    <>
      {tab === 'today' && <Today go={go} />}
      {tab === 'seance' && <Seance go={go} />}
      {tab === 'repas' && <Repas />}
      {tab === 'progres' && <Progres />}
      {!focus && <Nav tab={tab} go={go} />}
      <RestTimer />
      <SfxLayer />
      <ToastLayer />
    </>
  );
}
