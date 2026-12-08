# Aviculture — P02

Depuis la branche P02, démarrer le projet avec `docker compose up -d --build`. Accéder à http://localhost:5173. Le backend répond sur http://localhost:8051/health/.

Django applique les migrations au démarrage. Le volume PostgreSQL conserve les poulaillers, les lots, la saisie du jour et les ventes. Un lot de démonstration reprend les chiffres initiaux de P01. Les anciennes saisies P01 en mémoire ne sont pas récupérables.

Dans **Lots**, renseigner le nom du poulailler ou choisir un nom existant, puis créer un lot avec son effectif, sa date et son âge à l’arrivée. Le sélecteur en haut change de lot. Une nouvelle saisie à la même date remplace la précédente. Les journées sont calculées à l’heure de Bamako. Le calendrier vaccinal illustratif reste réservé au lot de démonstration.
