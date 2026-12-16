# Les services

## À quoi ça sert

Un service contient la **logique applicative** d'un sujet : il valide les données (avec les composants métier), interroge la base (avec les repositories TypeORM), applique les règles, puis renvoie un résultat ou lève une erreur.

## Pourquoi

- **Il ne connaît pas HTTP** : pas de `req`, pas de `res`, pas de code de statut. Il lève des erreurs métier (`ConflictError`, `NotFoundError`…) et c'est le middleware d'erreurs qui les traduit.
- **Il reçoit l'id de l'utilisateur en paramètre**, déjà vérifié par le middleware d'authentification. Il ne le lit jamais dans les données envoyées par le client.

## Dans le projet

| Service | Méthodes |
|---|---|
| `AuthenticateService` | `signup`, `signin` |
| `CharacterService` | `findMine`, `findOne`, `create`, `update`, `remove`, `findOwned` |
| `CharacterProfessionService` | `list`, `upsert`, `remove` |

## Les règles de sécurité

### Inscription et connexion

- Le mot de passe est haché avec **bcrypt** (coût 10). Le sel est inclus dans le hash.
- Le hash n'est **jamais** renvoyé : `select: false` sur la colonne, et retrait manuel après `save()`.
- **Anti-énumération au login** : même erreur 401 pour un email inconnu et un mauvais mot de passe. `bcrypt.compare` s'exécute dans les deux cas (avec un hash leurre si l'email n'existe pas), pour que le temps de réponse ne trahisse rien.
- **Inscriptions simultanées** : la vérification en code ne suffit pas. L'erreur Postgres `23505` (violation de `UNIQUE`) est traduite en 409 au lieu d'une 500.
- Le token ne contient que l'**id** : il est lisible par tous (signé, pas chiffré). Il expire au bout d'une heure.

### Personnages : « seulement les miens »

`findOwned(userId, id)` est **la** définition de la règle de propriété. Elle n'existe qu'à cet endroit :

```ts
findOne({ where: { id: characterId, user: { id: userId } } })
```

- La condition de propriété est **dans la requête** : il n'existe aucun moment où le code sait qu'un personnage appartient à quelqu'un d'autre.
- Inexistant ou appartenant à un autre → **même 404**. Un 403 avouerait que le personnage existe.
- La propriété est vérifiée **avant** la validation des données : sinon un intrus recevrait un 400 sur le personnage d'un autre.
- `CharacterProfessionService` **réutilise** `findOwned` (composition) au lieu de la recopier.

## Les techniques utilisées

- `Promise.all` pour lancer plusieurs vérifications indépendantes en parallèle.
- `existsBy` pour tester l'existence sans charger l'objet.
- `{ id: x }` dans un `save()` pour remplir une clé étrangère sans charger l'objet lié.
- Requêtes SQL **paramétrées** (`$1`, `$2`) pour la table `race_class` : jamais de valeur collée dans la chaîne SQL (injection).
- `repository.upsert(...)` : un seul `INSERT ... ON CONFLICT DO UPDATE`, atomique, pour le `PUT` des métiers.
- `delete(...).affected` pour savoir en une requête si une ligne a été supprimée.

## Codes d'erreur

| Situation | Erreur | Statut |
|---|---|---|
| données invalides | `ValidationError` | 400 |
| identifiants invalides | `UnauthorizedError` | 401 |
| ressource absente ou pas à moi | `NotFoundError` | 404 |
| email ou pseudo déjà pris | `ConflictError` | 409 |

Ce qui est **dans l'URL** et n'existe pas → 404. Ce qui est **dans le body** et ne respecte pas une règle → 400.
