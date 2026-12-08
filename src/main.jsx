import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, Bell, Bird, PackageOpen, CalendarDays, Check, CircleX, Coins, Egg, House, Layers, Plus, Save, Syringe, Wheat } from 'lucide-react';
import './styles.css';
import { request } from './api.js';

const navigation = [
  ['Accueil', House], ['Lots', Layers], ['Vaccins', Syringe], ['Ventes', Coins],
];
const fields = [
  ['eggs', 'Œufs récoltés', Egg], ['broken', 'Œufs cassés', Egg],
  ['feed', 'Aliment (kg)', Wheat], ['losses', 'Pertes', CircleX],
];
const format = new Intl.NumberFormat('fr-ML');

function LotForm({ title, flocks, date, busy, onCreate }) {
  return (
        <form className="card panel sale" onSubmit={event => {
          event.preventDefault();
          onCreate(Object.fromEntries(new FormData(event.currentTarget)));
        }}>
          <h2>{title}</h2>
          <label>Poulailler<input name="house" required maxLength="80" list="houses"/></label>
          <datalist id="houses">{[...new Set(flocks.map(f => f.house))].map(name => <option key={name} value={name}/>)}</datalist>
          <label>Nom du lot<input name="name" required maxLength="80"/></label>
          <label>Date d’arrivée<input name="arrival" type="date" max={date} defaultValue={date} required/></label>
          <label>Âge à l’arrivée (jours)<input name="age" type="number" min="0" defaultValue="0" required/></label>
          <label>Effectif initial<input name="initial" type="number" min="1" required/></label>
          <button disabled={busy} className="primary">Créer le lot</button>
        </form>
  );
}

function App() {
  const [page, setPage] = useState('Accueil');
  const [flocks, setFlocks] = useState([]);
  const [today, setToday] = useState(null);
  const [selected, setSelected] = useState(null);
  const [entry, setEntry] = useState({});
  const [sale, setSale] = useState({ quantity: 1, unit: 30, price: 3000 });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const flock = flocks.find(item => item.id === selected);

  async function load() {
    setMessage('');
    try {
      const result = await request('');
      setFlocks(result.flocks);
      setToday(result.date);
      let remembered;
      try { remembered = Number(localStorage.getItem('aviculture.activeLot')); } catch {}
      const active = result.flocks.find(f => f.id === remembered) || result.flocks.find(f => !f.demo);
      setSelected(active?.id ?? null);
    } catch (error) { setMessage(error.message); }
  }

  useEffect(() => { load(); }, []);

  function selectLot(id) {
    setSelected(id);
    try { localStorage.setItem('aviculture.activeLot', String(id)); } catch {}
  }

  function go(destination) {
    if (pending.current) return;
    setMessage('');
    setPage(destination);
    if (destination === 'Saisie du jour') setEntry(flock.day);
  }

  async function submit(action, data, confirmation, destination) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setMessage('');
    try {
      const path = action ? flock.id + '/' + action + '/' : '';
      const updated = await request(path, { ...data, date: flock?.date || today });
      setFlocks(old => action ? old.map(f => f.id === updated.id ? updated : f) : [...old, updated]);
      selectLot(updated.id);
      setPage(destination);
      setMessage(confirmation);
    } catch (error) { setMessage(error.message); }
    finally { pending.current = false; setBusy(false); }
  }

  if (!today) return <main className="app"><h1>Aviculture</h1><p role="status">{message || 'Chargement des lots…'}</p>{message && <button className="primary" onClick={load}>Réessayer</button>}</main>;
  const lotForm = <LotForm title={flock ? 'Nouveau lot' : 'Créer mon premier lot'} flocks={flocks} date={today} busy={busy}
    onCreate={data => submit('', data, 'Lot créé.', 'Accueil')}/>;
  if (!flock) {
    const demo = flocks.find(f => f.demo);
    return <div className="app"><header><div className="brand"><Bird/><div>Aviculture<small>🇲🇱 Mali</small></div></div><h1>Mon élevage</h1></header>
      <main>{message && <p role="status" className="notice">{message}</p>}{lotForm}
      {demo && <button className="demo-link" disabled={busy} onClick={() => selectLot(demo.id)}>Explorer le lot de démonstration</button>}</main></div>;
  }
  const {day, stock, income, vaccinated} = flock;

  return <div className="app">
    <header>
      <div className="brand"><Bird size={32}/><div>Aviculture<small>🇲🇱 Mali</small></div>
        <button className="bell" type="button" aria-label="Rappels de vaccination" onClick={() => go('Vaccins')}><Bell/></button>
      </div>
      {page === 'Saisie du jour' && <button className="back" aria-label="Retour à l’accueil" onClick={() => go('Accueil')}><ArrowLeft/></button>}
      {page === 'Accueil' && <span className="hen" aria-hidden="true">🐓</span>}
      <h1>{page === 'Accueil' ? 'Aujourd’hui' : page}</h1>
      <label className="context">{page === 'Accueil' ? <House/> : <Layers/>}<select aria-label="Choisir un lot" disabled={busy} value={selected} onChange={event => {
        const next = flocks.find(f => f.id === Number(event.target.value));
        selectLot(next.id); setEntry(next.day); setMessage('');
      }}>{flocks.map(f => <option value={f.id} key={f.id}>{f.house} · {f.name}{f.demo ? ' (démo)' : ''}</option>)}</select></label>
    </header>
    <main>
      {message && <p role="status" className="notice">{message}</p>}
      {page === 'Accueil' && <>
        <div className="stats">
          {[[Bird, 'Poules', flock.birds], [Egg, 'Œufs du jour', day.eggs],
            [PackageOpen, 'Stock', stock, 'œufs'], [Coins, 'Ventes', income, 'FCFA']].map(([Icon, label, value, unit]) =>
            <div className="card stat" key={label}><Icon/><b>{label}</b><strong>{format.format(value)} {unit && <small>{unit}</small>}</strong></div>)}
        </div>
        <button className="primary" onClick={() => go('Saisie du jour')}><Plus/> {flock.recorded ? 'Modifier la saisie du jour' : 'Saisir la journée'}</button>
        {flock.demo && !vaccinated && <button className="card reminder" onClick={() => go('Vaccins')}><Syringe/><span><b>Vaccin à venir</b><small>Lot Pondeuses 01 · 12 décembre</small></span></button>}
      </>}
      {page === 'Saisie du jour' && <form onSubmit={event => { event.preventDefault(); submit('day', entry, 'Journée enregistrée.', 'Accueil'); }}>
        {fields.map(([key, label, Icon]) => <div className="card field" key={key}>
          <label htmlFor={key}><Icon/>{label}</label>
          <div className="stepper">
            <button type="button" aria-label={`Diminuer : ${label}`} onClick={() => setEntry({ ...entry, [key]: Math.max(0, entry[key] - 1) })}>−</button>
            <input id={key} type="number" min="0" step={key === 'feed' ? '0.1' : '1'} required value={entry[key]} onChange={event => setEntry({ ...entry, [key]: event.target.value === '' ? '' : Number(event.target.value) })}/>
            <button type="button" aria-label={`Augmenter : ${label}`} onClick={() => setEntry({ ...entry, [key]: Number(entry[key]) + 1 })}>+</button>
          </div>
        </div>)}
        <button disabled={busy} className="primary"><Save/> Enregistrer</button>
      </form>}
      {page === 'Lots' && <>
        <section className="card panel"><h2>{flock.name}</h2><p>{flock.house} · {flock.birds} poules · {flock.age} jours</p><button className="primary" onClick={() => go('Saisie du jour')}>Saisir la journée</button></section>
        <details className="new-lot"><summary>Créer un lot</summary>{lotForm}</details>
      </>}
      {page === 'Vaccins' && !flock.demo && <p>Aucune vaccination programmée pour ce lot.</p>}
      {page === 'Vaccins' && flock.demo && <>
        <section className={`card panel ${vaccinated ? '' : 'reminder'}`}>
          <span className="badge">{vaccinated ? 'Réalisé' : 'À faire'}</span>
          <Syringe/><h2>Vaccination du lot</h2><p className="date"><CalendarDays/> Date prévue · 12 décembre</p>
          {flock.demo && !vaccinated && <button className="primary" disabled={busy} onClick={() => submit('vaccinate', {}, 'Vaccination enregistrée.', 'Vaccins')}><Check/> Marquer comme réalisé</button>}
        </section>
        <h2>Historique</h2>
        <div className="card panel"><b>Vaccination du 15 novembre</b><span className="badge">Réalisé</span></div>
      </>}
      {page === 'Ventes' && <form className="card panel sale" onSubmit={event => { event.preventDefault(); submit('sale', sale, 'Vente enregistrée.', 'Ventes'); }}>
        <h2>Nouvelle vente</h2><p>{format.format(stock)} œufs disponibles</p>
        <label>Conditionnement<select value={sale.unit} onChange={event => setSale({ ...sale, unit: Number(event.target.value) })}><option value="1">À l’unité</option><option value="30">Plateau de 30</option><option value="360">Carton de 360</option></select></label>
        <label>Quantité<input type="number" min="1" required value={sale.quantity} onChange={event => setSale({ ...sale, quantity: event.target.value })}/></label>
        <label>Prix par conditionnement (FCFA)<input type="number" min="1" required value={sale.price} onChange={event => setSale({ ...sale, price: event.target.value })}/></label>
        <button disabled={busy} className="primary">Enregistrer la vente</button>
      </form>}
    </main>
    <nav aria-label="Navigation principale">{navigation.map(([label, Icon]) => <button key={label} aria-current={page === label ? 'page' : undefined} onClick={() => go(label)}><Icon/>{label}</button>)}</nav>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
