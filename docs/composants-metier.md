# Les composants métier

## À quoi ça sert

Un composant métier est un fichier de **fonctions pures** qui expriment les règles du domaine :

- pas de base de données ;
- pas d'Express ;
- même entrée = même résultat, toujours.

## Pourquoi

- **Testables en une ligne** : « telle entrée donne tel résultat ». Pas de mock, pas de serveur.
- **Indépendants de la technique** : si demain on remplace Express ou TypeORM, les règles ne bougent pas.
- **Lisibles** : toutes les règles d'un sujet sont au même endroit.

Typexpress met ses vérifications directement dans les services. Ça marche, mais pour les tester il faudrait simuler toute la base.

## Dans le projet

| Fichier | Règles |
|---|---|
| `registration-rules.ts` | format de l'email (254 caractères max), pseudo (3 à 20 lettres, chiffres, `-`, `_`), mot de passe (8 caractères min, 72 octets max pour bcrypt, une lettre et un chiffre), normalisation de l'email |
| `character-rules.ts` | nom (2 à 12 lettres, style WoW), normalisation du nom (`aRtHaS` → `Arthas`), niveau (1 à 60), ids valides, validation de création et de modification |
| `profession-rules.ts` | niveau de compétence (1 à 300), règle des 2 métiers principaux maximum |

Les tests sont dans `api/__test__/*.test.ts`.

## Les techniques utilisées

- **Paramètres `unknown`** : les valeurs viennent de `req.body`, que le client remplit comme il veut. On ne prétend pas que ce sont des chaînes.
- **Type guards** (`value is string`) : après un test `true`, TypeScript sait que la valeur a le bon type, sans cast.
- **Unions discriminées** pour les résultats :
  ```ts
  { valid: true; data: ... } | { valid: false; errors: string[] }
  ```
  Après `if (result.valid)`, TypeScript sait si `data` ou `errors` existe.
- **Toutes les erreurs d'un coup**, pas seulement la première : l'utilisateur corrige tout son formulaire en une fois.
- **Seuls les champs connus sont lus** : un `userId` envoyé dans le body est ignoré. Un test le vérifie.
- **Constantes exportées** (`MAX_LEVEL`, `MAX_SKILL_LEVEL`…) utilisées aussi dans les messages d'erreur : une valeur métier n'existe qu'à un seul endroit.

## Ce qui n'est PAS dans un composant

Une règle qui a besoin de la base reste dans le service :

- l'unicité de l'email et du pseudo ;
- l'existence d'une race, d'une classe, d'un royaume ;
- la combinaison race/classe (table `race_class`) ;
- le nombre de métiers principaux déjà appris.

Le service **lit** la base, puis **appelle** le composant avec ce qu'il a trouvé. Exemple : `canSetProfession({ isPrimary, alreadyKnown, primaryCount })` reçoit des valeurs déjà calculées.

## Le cas subtil de la règle des métiers

Mettre à jour le niveau d'un métier principal **déjà appris** ne doit pas être bloqué par la limite de 2 : le nombre de métiers différents ne change pas. D'où le paramètre `alreadyKnown`, et un test dédié.

## Limite connue

Une règle qui **compte des lignes** ne peut être vraiment garantie que par la base (verrou, transaction ou trigger). Deux requêtes simultanées peuvent toutes les deux lire « 1 métier principal » et passer.
