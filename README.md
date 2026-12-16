# WoW Forever Companion

Site compagnon pour **World of Warcraft: Forever** : chaque joueur crée un compte, enregistre ses personnages (race, classe, royaume, niveau) et suit leurs métiers.

---

## Architecture

```mermaid
flowchart LR
    B["Navigateur<br/>Angular 22<br/>:4200"]
    A["API Express<br/>TypeORM<br/>:3000"]
    R["PostgREST<br/>:3001"]
    D[("PostgreSQL")]

    B -- "comptes, personnages, métiers<br/>(JWT)" --> A
    B -- "catalogue<br/>(lecture seule, anonyme)" --> R
    A -- "schéma public" --> D
    R -- "schéma api (vues)" --> D
```

| Service | Port | Rôle |
|---|---|---|
| `front` | 4200 | Application Angular (le site) |
| `api` | 3000 | API Express : authentification, personnages, métiers |
| `postgrest` | 3001 | API REST générée automatiquement pour le catalogue |
| `database` | interne | PostgreSQL (non exposé sur la machine) |

**Pourquoi deux API ?**
- Le **catalogue** (factions, races, classes, royaumes, métiers, combinaisons race/classe) est en **lecture seule**, sans règle métier ni utilisateur connecté. PostgREST le sert directement depuis des vues SQL, sans une ligne de code.
- Les **comptes, personnages et métiers** ont des règles (propriété des personnages, combinaisons race/classe, 2 métiers principaux maximum…). Ces règles vivent dans les services et composants métier Express, où elles sont testées.

**Sécurité du catalogue :** PostgREST n'expose que le schéma `api`, qui ne contient que des vues. Le rôle anonyme `web_anon` n'a que le droit `SELECT` sur ces vues. Les tables (dont `app_user` et ses `password_hash`) sont invisibles pour lui.

---

## Stack

- **Front** : Angular 22 (signals, `httpResource`, reactive forms), Vitest
- **API** : Node, Express 5, TypeORM, bcrypt, JSON Web Token, Vitest
- **Base** : PostgreSQL, PostgREST
- **Outillage** : Docker Compose (aucune installation de Node nécessaire sur la machine)

---

## Lancer le projet

**Prérequis :** Docker et Docker Compose.

```bash
# 1. Récupérer le dépôt
git clone <url-du-depot> wow-companion
cd wow-companion

# 2. Créer le fichier d'environnement, puis le remplir (voir le tableau ci-dessous)
cp .env.sample .env

# 3. Installer les dépendances (une seule fois, et après chaque changement de package.json)
docker compose run --rm api npm install
docker compose run --rm front npm install

# 4. Démarrer
docker compose up
```

Au démarrage, l'API applique automatiquement les migrations : création des tables, catalogue, vues PostgREST.

| URL | Contenu |
|---|---|
| http://localhost:4200 | le site |
| http://localhost:3000 | l'API (`{"status":"ok"}`) |
| http://localhost:3001/race | le catalogue (exemple) |

### Variables d'environnement (`.env`)

| Variable | Exemple | Rôle |
|---|---|---|
| `PORT` | `3000` | port de l'API dans son conteneur |
| `PG_HOST` | `database` | nom du **service** Postgres dans le compose (pas `localhost`) |
| `PG_PORT` | `5432` | port interne de Postgres |
| `PG_USER` | `postgres` | utilisateur Postgres |
| `PG_PASSWORD` | `motdepasse` | mot de passe Postgres (éviter `@ : / #`, ils cassent l'URI de PostgREST) |
| `PG_DATABASE` | `wow_companion` | nom de la base |
| `JWT_SECRET` | une longue chaîne aléatoire | clé de signature des tokens |
| `CORS_ORIGIN` | `http://localhost:4200` | origine(s) autorisée(s) à appeler les API, séparées par des virgules |

> Le `.env` n'est **jamais** commité (il est dans `.gitignore`). Seul `.env.sample`, avec les clés vides, est versionné.

### Repartir d'une base vide

```bash
docker compose down -v
docker compose up
```

`-v` supprime le volume des données. Toutes les migrations sont rejouées au démarrage.

---

## Tests

```bash
# API : composants métier (règles d'inscription, de personnage, de métiers)
docker compose run --rm api npm test

# Front : services, composants et pages
docker compose run --rm front npx ng test --watch=false
```

Les tests ne dépendent d'aucun serveur lancé : les règles métier sont des fonctions pures, et le front utilise un faux serveur HTTP (`provideHttpClientTesting`).

Des scénarios manuels de bout en bout sont dans `api/rest/` (extension VS Code *REST Client*).

---

## Commandes utiles

```bash
# Générer une migration de structure après une modification d'entité
docker compose run --rm api npm run typeorm -- migration:generate -d src/data-source.ts src/migrations/<nom>

# Créer une migration vide (données, vues, rôles)
docker compose run --rm api npm run typeorm -- migration:create src/migrations/<nom>

# Annuler la dernière migration
docker compose run --rm api npm run typeorm -- migration:revert -d src/data-source.ts

# Ouvrir psql
docker compose exec database psql -U postgres -d wow_companion
```

---

## Structure du dépôt

```
wow-companion/
├── compose.yml          les 4 services
├── .env.sample          les variables à remplir
├── docs/                MCD et documentation par brique
├── api/
│   ├── rest/            scénarios de test manuels (.rest)
│   ├── __test__/        tests Vitest des composants métier
│   └── src/
│       ├── entities/    le modèle de données (TypeORM)
│       ├── migrations/  l'historique versionné de la base
│       ├── components/  les règles métier (fonctions pures)
│       ├── services/    la logique applicative
│       ├── controllers/ HTTP <-> services
│       ├── routers/     URL -> contrôleur
│       ├── middlewares/ authentification, erreurs
│       ├── app.ts       description de l'application
│       └── index.ts     démarrage (base, puis écoute)
└── front/
    └── src/app/
        ├── pages/       une page par route
        ├── components/  composants réutilisables
        ├── services/    accès aux API et état de connexion
        ├── guards/      redirection vers /login
        ├── interceptors/ ajout du token
        └── validators/  règles de formulaire
```

---

## Documentation

- [Modèle conceptuel de données (MCD)](docs/wow_forever.svg) (source Mocodo : [`docs/wow_forever.mcd`](docs/wow_forever.mcd))
- [Initialisation (Docker, Postgres, Express)](docs/init.md)
- [Entités](docs/entites.md)
- [Migrations](docs/migrations.md)
- [Composants métier](docs/composants-metier.md)
- [Services](docs/services.md)
- [Contrôleurs](docs/controleurs.md)
- [Routes](docs/routes.md)
- [Middlewares](docs/middlewares.md)
- [PostgREST et le catalogue](docs/postgrest.md)
- [Front Angular](docs/front.md)

---

## Fonctionnalités de la v1.0

- Inscription et connexion (mot de passe haché avec bcrypt, token JWT valable 1 h)
- Création, modification et suppression de **ses** personnages
- Contrôle des combinaisons race/classe de WoW Forever (56 combinaisons)
- Métiers des personnages : 2 métiers principaux maximum, compétence de 1 à 300
- Catalogue public servi par PostgREST

## Améliorations connues

- **Token dans le `localStorage`** : lisible par un script injecté (XSS). Alternative : cookie `httpOnly`.
- **PostgREST se connecte en `postgres`** : en production, utiliser un rôle `authenticator` dédié.
- **Règle des 2 métiers principaux** : deux requêtes simultanées peuvent la contourner ; seule la base (verrou, transaction ou trigger) peut la garantir totalement.
- **Rôle de guilde sans guilde** : sera traité avec les services de guilde (v2).
