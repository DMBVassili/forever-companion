# Les entités

## À quoi ça sert

Une entité est une **classe TypeScript qui décrit une table**. Chaque propriété décorée devient une colonne, chaque relation devient une clé étrangère. TypeORM s'en sert pour :

- générer les migrations (en comparant les entités à la base) ;
- écrire les requêtes à notre place (`find`, `save`, `delete`…) ;
- transformer les lignes de la base en objets, et inversement.

## Pourquoi

Le modèle de données est écrit **une seule fois**, dans le code, avec les types TypeScript. Le SQL de création des tables en est déduit automatiquement, et le compilateur vérifie qu'on n'utilise pas une colonne qui n'existe pas.

## Dans le projet

| Entité | Table | Rôle |
|---|---|---|
| `Faction` | `faction` | Alliance, Horde |
| `Race` | `race` | une race jouable et sa faction |
| `WowClass` | `wow_class` | une classe (`class` est un mot réservé en TS) |
| `RuleSet` | `rule_set` | un type de royaume : Normal, PVP, Roleplay |
| `Profession` | `profession` | un métier, principal ou secondaire (enum) |
| `Guild` | `guild` | une guilde (utilisée en v2) |
| `User` | `app_user` | un compte (`user` est un mot réservé de Postgres) |
| `Character` | `game_character` | un personnage (`character` est un mot-clé SQL) |
| `CharacterProfession` | `character_profession` | association EXERCER, avec `skill_level` |

La table `race_class` (combinaisons jouables) est générée par le `@ManyToMany` entre `Race` et `WowClass`.

## Les décorateurs utilisés

| Décorateur | Effet |
|---|---|
| `@Entity('nom')` | la classe est une table, avec ce nom |
| `@PrimaryGeneratedColumn()` | clé primaire auto-incrémentée (`SERIAL`) |
| `@PrimaryColumn()` | colonne qui fait partie d'une clé primaire (clé composite) |
| `@Column('text', { unique: true })` | colonne avec son type et ses options |
| `@CreateDateColumn()` | date remplie par Postgres à l'insertion (`DEFAULT now()`) |
| `@ManyToOne` | côté 1,1 ou 0,1 d'une association : **porte la clé étrangère** |
| `@OneToMany` | côté inverse : **aucune colonne**, sert seulement à charger les liens |
| `@ManyToMany` + `@JoinTable` | N,N **sans attribut** : TypeORM crée la table de liaison |
| `@Check('nom', 'sql')` | contrainte `CHECK` vérifiée par Postgres |

## Du MCD aux entités

- **Cardinalité 1,1** → `@ManyToOne(..., { nullable: false })` : la clé étrangère est obligatoire.
- **Cardinalité 0,1** → `@ManyToOne(..., { nullable: true })` : la clé étrangère peut être vide (`Character.guild`).
- **Association N,N avec attribut** (EXERCER et `skill_level`) → une **entité à part entière**, avec une clé primaire composite.
- **Association N,N sans attribut** (POUVOIR_JOUER) → un simple `@ManyToMany`.
- **Attribut d'association 0,1** (`role` sur APPARTENIR) → une colonne de l'entité côté 0,1 (`Character.role`).

## Les choix de suppression (`onDelete`)

| Relation | `onDelete` | Pourquoi |
|---|---|---|
| Character → User | `CASCADE` | un compte supprimé emporte ses personnages |
| Character → Guild | `SET NULL` | le personnage survit à la dissolution de sa guilde |
| Character → Race, WowClass, RuleSet | `RESTRICT` | données de référence : on ne supprime pas ce qui est utilisé |
| Race → Faction, Guild → Faction, Guild → RuleSet | `RESTRICT` | idem |
| CharacterProfession → Character | `CASCADE` | un lien de métier n'a pas de sens sans son personnage |
| CharacterProfession → Profession | `RESTRICT` | donnée de référence |

`RESTRICT` est écrit explicitement partout, même quand le comportement par défaut (`NO ACTION`) donnerait presque le même résultat, pour que **l'intention se lise dans le code**.

## Les contraintes vérifiées par la base

- `UNIQUE` sur les noms du catalogue, sur `email` et `pseudo`.
- Enum `profession_type` (`principal`, `secondaire`) et enum `guild_role` (`maitre`, `officier`, `membre`).
- `CHK_skill_level` : `skill_level` entre 1 et 300.
- `CHK_level` : `level` entre 1 et 60.
- Clé primaire composite `(characterId, professionId)` : un personnage ne peut pas avoir deux fois le même métier.

Ces règles sont **aussi** vérifiées dans les composants métier, qui renvoient un message clair. La base est le dernier rempart : elle protège les données même contre une écriture qui ne passe pas par l'API.

## Pièges rencontrés

- **`tsx` ne génère pas les métadonnées de type** : il faut toujours donner le type de colonne (`@Column('text')`, pas `@Column()`), sinon `ColumnTypeUndefinedError`.
- **`select: false` sur `passwordHash`** protège les lectures (`find`), mais pas le retour de `save()` : il faut retirer le hash à la main avant de renvoyer un utilisateur.
- **Imports circulaires** (`Race` ↔ `Faction`) : toujours `() => Faction` dans les décorateurs, jamais `Faction` directement.
- **`SET NULL` ne touche pas à `role`** : un personnage peut se retrouver sans guilde avec le rôle `maitre`. À traiter dans le service de guilde (v2).
