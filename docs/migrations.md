# Les migrations

## À quoi ça sert

Une migration est un fichier qui fait **évoluer la base d'un état à un autre**. Elle contient deux méthodes :

- `up()` : applique le changement (créer une table, ajouter une contrainte, insérer des données) ;
- `down()` : l'annule exactement, dans l'ordre inverse.

TypeORM note chaque migration appliquée dans la table `migrations`, et ne la rejoue jamais.

## Pourquoi

- **L'historique de la base est versionné avec le code.** Sur un clone neuf, `docker compose up` reconstruit exactement la même base.
- **Rien n'est modifié dans notre dos** : `synchronize` est à `false`. Sans ça, TypeORM adapterait la base aux entités à chaque démarrage, et pourrait supprimer des colonnes, donc des données.
- **On peut revenir en arrière** avec `migration:revert`.

## Dans le projet

| Migration | Type | Contenu |
|---|---|---|
| `faction-race` | structure | tables `faction` et `race` |
| `catalogue-guild` | structure | `wow_class`, `rule_set`, `profession` (enum), `guild` |
| `user-character` | structure | `app_user`, `game_character` (enum `guild_role`, 5 clés étrangères) |
| `guild-fk-restrict` | structure | `RESTRICT` sur les clés étrangères de `guild` |
| `character-profession` | structure | `character_profession` (clé composite, `CHECK`) |
| `catalogue` | **données** | factions, races, classes, royaumes, métiers |
| `race-class` | structure | table de liaison `race_class` |
| `race-class-data` | **données** | les 56 combinaisons race/classe |
| `postgrest` | sécurité | schéma `api`, vues, rôle `web_anon` |
| `contraintes-coherence` | structure | `RESTRICT` Race → Faction, `CHK_level` |

## Deux façons de créer une migration

| Commande | Quand | Ce qu'elle fait |
|---|---|---|
| `migration:generate` | après une modification d'entité | compare les entités à la base et écrit le SQL de la différence |
| `migration:create` | pour des données, des vues, des rôles | crée un fichier vide à remplir soi-même |

`generate` ne connaît que la **structure** : il ne sait rien des données, des vues ni des droits.

## Migration de données ou seed ?

| | Migration de données | Seed |
|---|---|---|
| Contenu | les données sans lesquelles l'application ne marche pas (le catalogue) | des données de démo ou de test |
| Où | partout : dev, test, production | seulement en dev ou en test |

Le catalogue est dans une migration : sans races, impossible de créer un personnage.

## Règles suivies

- **Une migration = une étape logique**, pas un fichier d'entité. « Catalogue + guildes » forme une seule migration.
- **Jamais d'id en dur** dans les données : on retrouve les ids par leur nom avec une sous-requête ou une jointure. Rien ne garantit que l'Alliance aura l'id 1.
- **Un garde-fou dans les migrations de données** : une jointure qui ne trouve pas un nom mal orthographié ignore la ligne **sans erreur**. On vérifie donc le total inséré et on lève une erreur s'il est faux. Comme chaque migration s'exécute dans une transaction, l'erreur annule tout.
- **Une migration poussée et appliquée ailleurs ne se modifie plus** : on en écrit une nouvelle. Modifier un fichier déjà appliqué n'a aucun effet sur les bases qui l'ont enregistré.
- **Arrêter l'API pendant qu'on écrit une migration** (`docker compose stop api`) : avec `migrationsRun: true` et `tsx watch`, un redémarrage appliquerait une migration vide ou à moitié écrite, puis l'enregistrerait comme faite.

## Pièges rencontrés

- `import { MigrationInterface, QueryRunner }` généré sans `type` : avec `verbatimModuleSyntax`, il faut `import type`.
- `migration:generate ... src/migrations` (sans nom) crée le fichier **à côté** du dossier : toujours écrire `src/migrations/<nom>`.
- Une apostrophe dans une chaîne SQL se double : `'Éolide de l''Ordre suprême'`.
- `TRUNCATE ... CASCADE` vide **aussi** les tables qui référencent celles-ci (personnages, guildes) : dangereux pour un `revert` en production.
- Un `CHECK` ajouté sur une table déjà remplie est vérifié sur **toutes** les lignes existantes : la migration échoue si une seule ligne ne le respecte pas.
- `POSTGRES_PASSWORD` et `POSTGRES_DB` ne sont lus qu'à la **première** création du volume.
