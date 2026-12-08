# Aviculture

P01 propose une interface de démonstration pour les élevages de pondeuses. Elle reprend la maquette mobile avec l’accueil, les lots, la saisie du jour, les vaccins et les ventes.

## Démarrage local

```bash
docker compose up --build
```

Ouvrir http://localhost:5173. Le service Django répond sur http://localhost:8051/health/.

Pour essayer l’interface seule avec Node.js 22 ou plus récent, utiliser `npm install` puis `npm run dev`.

Les données de démonstration vivent en mémoire et sont réinitialisées au rechargement. Le projet Docker fournit PostgreSQL pour la phase suivante. Le calendrier sanitaire présenté contient des données fictives.
