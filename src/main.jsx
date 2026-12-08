import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, Bell, CalendarDays, Check, CircleX, Coins, Egg, House, Layers, Plus, Save, Syringe, Wheat } from 'lucide-react';
import './styles.css';

const navigation = [
  ['Accueil', House], ['Lots', Layers], ['Vaccins', Syringe], ['Ventes', Coins],
];
const fields = [
  ['eggs', 'Œufs récoltés', Egg], ['broken', 'Œufs cassés', Egg],
  ['feed', 'Aliment (kg)', Wheat], ['losses', 'Pertes', CircleX],
];
const initialDay = { eggs: 85, broken: 5, feed: 12, losses: 0 };
const format = new Intl.NumberFormat('fr-ML');

function App() {
  const [page, setPage] = useState('Accueil');
  const [day, setDay] = useState(initialDay);
  const [entry, setEntry] = useState(initialDay);
  const [sale, setSale] = useState({ quantity: 1, unit: 30, price: 3000 });
  const [sold, setSold] = useState(60);
  const [income, setIncome] = useState(6000);
  const [vaccinated, setVaccinated] = useState(false);
  const [message, setMessage] = useState('');
  const stock = day.eggs - day.broken - sold;

  function go(destination) {
    setMessage('');
    setPage(destination);
    if (destination === 'Saisie du jour') setEntry(day);
  }

  function saveDay(event) {
    event.preventDefault();
    if (entry.broken > entry.eggs || entry.eggs - entry.broken < sold || entry.losses > 100) {
      setMessage('Vérifie les pertes, les œufs cassés et les quantités déjà vendues.');
      return;
    }
    setDay(entry);
    go('Accueil');
    setMessage('Journée enregistrée.');
  }

  function saveSale(event) {
    event.preventDefault();
    const eggs = sale.quantity * sale.unit;
    if (eggs > stock) {
      setMessage('Stock insuffisant pour cette vente.');
      return;
    }
    setSold(sold + eggs);
    setIncome(income + sale.quantity * sale.price);
    setMessage('Vente enregistrée.');
  }

  return <div className="app">
    <header>
      <div className="brand"><Egg size={30}/><div>Aviculture<small>🇲🇱 Mali</small></div>
        <button className="bell" type="button" aria-label="Rappels de vaccination" onClick={() => go('Vaccins')}><Bell/></button>
      </div>
      {page === 'Saisie du jour' && <button className="back" aria-label="Retour à l’accueil" onClick={() => go('Accueil')}><ArrowLeft/></button>}
      <h1>{page === 'Accueil' ? 'Aujourd’hui' : page}</h1>
      <div className="context">{page === 'Accueil' ? <House/> : <Layers/>}{page === 'Accueil' ? 'Poulailler 1' : 'Lot Pondeuses 01'}</div>
    </header>
    <main>
      {message && <p role="status" className="notice">{message}</p>}
      {page === 'Accueil' && <>
        <div className="stats">
          {[[Egg, 'Poules', 100 - day.losses], [Egg, 'Œufs du jour', day.eggs],
            [Layers, 'Stock', stock, 'œufs'], [Coins, 'Ventes', income, 'FCFA']].map(([Icon, label, value, unit]) =>
            <div className="card stat" key={label}><Icon/><b>{label}</b><strong>{format.format(value)} {unit && <small>{unit}</small>}</strong></div>)}
        </div>
        <button className="primary" onClick={() => go('Saisie du jour')}><Plus/> Saisir la journée</button>
        {!vaccinated && <button className="card reminder" onClick={() => go('Vaccins')}><Syringe/><span><b>Vaccin à venir</b><small>Lot Pondeuses 01 · 12 décembre</small></span></button>}
      </>}
      {page === 'Saisie du jour' && <form onSubmit={saveDay}>
        {fields.map(([key, label, Icon]) => <div className="card field" key={key}>
          <label htmlFor={key}><Icon/>{label}</label>
          <div className="stepper">
            <button type="button" aria-label={`Diminuer : ${label}`} onClick={() => setEntry({ ...entry, [key]: Math.max(0, entry[key] - 1) })}>−</button>
            <input id={key} type="number" min="0" step={key === 'feed' ? '0.1' : '1'} required value={entry[key]} onChange={event => setEntry({ ...entry, [key]: event.target.value === '' ? '' : Number(event.target.value) })}/>
            <button type="button" aria-label={`Augmenter : ${label}`} onClick={() => setEntry({ ...entry, [key]: Number(entry[key]) + 1 })}>+</button>
          </div>
        </div>)}
        <button className="primary"><Save/> Enregistrer</button>
      </form>}
      {page === 'Lots' && <section className="card panel"><h2>Lot Pondeuses 01</h2><p>Poulailler 1 · {100 - day.losses} poules</p><button className="primary" onClick={() => go('Saisie du jour')}>Saisir la journée</button></section>}
      {page === 'Vaccins' && <>
        <section className={`card panel ${vaccinated ? '' : 'reminder'}`}>
          <span className="badge">{vaccinated ? 'Réalisé' : 'À faire'}</span>
          <Syringe/><h2>Vaccination du lot</h2><p className="date"><CalendarDays/> Date prévue · 12 décembre</p>
          {!vaccinated && <button className="primary" onClick={() => setVaccinated(true)}><Check/> Marquer comme réalisé</button>}
        </section>
        <h2>Historique</h2>
        <div className="card panel"><b>Vaccination du 15 novembre</b><span className="badge">Réalisé</span></div>
      </>}
      {page === 'Ventes' && <form className="card panel sale" onSubmit={saveSale}>
        <h2>Nouvelle vente</h2><p>{format.format(stock)} œufs disponibles</p>
        <label>Conditionnement<select value={sale.unit} onChange={event => setSale({ ...sale, unit: Number(event.target.value) })}><option value="1">À l’unité</option><option value="30">Plateau de 30</option><option value="360">Carton de 360</option></select></label>
        <label>Quantité<input type="number" min="1" required value={sale.quantity} onChange={event => setSale({ ...sale, quantity: event.target.value })}/></label>
        <label>Prix par conditionnement (FCFA)<input type="number" min="1" required value={sale.price} onChange={event => setSale({ ...sale, price: event.target.value })}/></label>
        <button className="primary">Enregistrer la vente</button>
      </form>}
    </main>
    <nav aria-label="Navigation principale">{navigation.map(([label, Icon]) => <button key={label} aria-current={page === label ? 'page' : undefined} onClick={() => go(label)}><Icon/>{label}</button>)}</nav>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
