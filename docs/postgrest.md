# PostgREST et le catalogue

## À quoi ça sert

PostgREST génère automatiquement une **API REST à partir de la base**. Chaque table ou vue du schéma exposé devient une URL, avec des filtres, du tri et une sélection de colonnes, sans une ligne de code.

## Pourquoi pour le catalogue

Le catalogue (factions, races, classes, royaumes, métiers, combinaisons race/classe) est :

- en **lecture seule** ;
- **public** (pas besoin d'être connecté) ;
- **sans règle métier**.

Écrire des routes Express pour ça serait du code sans valeur ajoutée. Les données qui ont des règles (comptes, personnages, métiers des personnages) restent dans Express, où les règles sont testées.

## La sécurité

Si PostgREST exposait le schéma `public`, il exposerait **toutes** les tables, y compris `app_user` et ses `password_hash`. D'où trois protections, créées par la migration `postgrest` :

1. **Un schéma `api` séparé**, qui ne contient que des **vues**. C'est le seul schéma exposé (`PGRST_DB_SCHEMAS: api`).
2. **Un rôle `web_anon`** (`NOLOGIN`), avec seulement `USAGE` sur le schéma `api` et `SELECT` sur ses vues. PostgREST l'endosse pour chaque requête anonyme (`PGRST_DB_ANON_ROLE`).
3. **Les vues lisent les tables avec les droits de leur propriétaire** (`postgres`) : `web_anon` n'a aucun droit sur les tables elles-mêmes.

Une vue est une **vitrine** : on choisit exactement les colonnes visibles (en `snake_case`, indépendamment des noms TypeORM), et on peut faire évoluer les tables sans casser l'API publique.

## Les vues

| URL | Vue | Colonnes |
|---|---|---|
| `/faction` | `api.faction` | `id`, `name` |
| `/race` | `api.race` | `id`, `name`, `faction_id`, `faction` (nom joint) |
| `/wow_class` | `api.wow_class` | `id`, `name` |
| `/race_class` | `api.race_class` | `race_id`, `race`, `class_id`, `class` |
| `/rule_set` | `api.rule_set` | `id`, `name` |
| `/profession` | `api.profession` | `id`, `name`, `type` (enum converti en texte) |

## Exemples de requêtes

| URL | Résultat |
|---|---|
| `/race?faction=eq.Alliance` | les races de l'Alliance |
| `/race?select=name` | seulement la colonne `name` |
| `/race?order=name.asc` | triées par nom |
| `/race_class?race_id=eq.3` | les classes jouables par la race 3 |
| `/profession?type=eq.secondaire` | Cuisine, Pêche, Secourisme |

Syntaxe : `colonne=opérateur.valeur`. Opérateurs utiles : `eq`, `neq`, `in.(a,b)`, `ilike.*texte*`.

## Vérifications

- `/app_user` → 404 : la table n'existe pas pour PostgREST.
- `POST /faction` → erreur `permission denied` : `web_anon` n'a que le `SELECT`.

## Pièges rencontrés

- PostgREST lit la structure de la base **au démarrage**. La migration se termine donc par `NOTIFY pgrst, 'reload schema'` pour qu'il la relise.
- Un `GRANT SELECT ON ALL TABLES IN SCHEMA api` ne vaut que pour les vues **qui existent déjà** : une nouvelle vue a besoin de son propre `GRANT`.
- Les rôles sont **globaux** au serveur Postgres : un `CREATE ROLE` peut échouer si le rôle existe déjà d'un ancien essai.
- Un caractère spécial dans `PG_PASSWORD` casse l'URI de connexion (`PGRST_DB_URI`).
- Sans `PGRST_SERVER_CORS_ALLOWED_ORIGINS`, PostgREST autorise toutes les origines.

## Pour la production

PostgREST se connecte aujourd'hui avec `postgres`, le super-utilisateur. La bonne pratique est un rôle `authenticator` (`LOGIN NOINHERIT`), sans aucun droit propre, auquel on accorde seulement le droit de devenir `web_anon`.
