# Les contrôleurs

## À quoi ça sert

Un contrôleur **traduit HTTP vers le service, puis le résultat du service vers HTTP**. Il :

1. récupère ce qu'il faut dans la requête (`req.body`, `req.params`, `req.user`) ;
2. appelle la méthode du service ;
3. renvoie le bon statut et le JSON.

Il ne contient **aucune règle métier**.

## Pourquoi

Chaque couche a un seul rôle. Si demain on remplace Express, seuls le routeur et le contrôleur changent : les services et les composants métier restent identiques.

## Dans le projet

| Contrôleur | Méthodes | Statuts |
|---|---|---|
| `AuthController` | `signup`, `signin` | 201, 200 |
| `CharacterController` | `list`, `getOne`, `create`, `update`, `remove` | 200, 200, 201, 200, 204 |
| `CharacterProfessionController` | `list`, `upsert`, `remove` | 200, 201 ou 200, 204 |

## Les règles suivies

- **L'id de l'utilisateur vient de `req.user`**, déposé par `authMiddleware` après vérification du token. **Jamais** de `req.body`.
- **`req.body ?? {}`** : sans en-tête `Content-Type: application/json`, Express 5 laisse `req.body` à `undefined`.
- **Pas de `try/catch`** : Express 5 transmet tout seul les erreurs des fonctions `async` au middleware d'erreurs. Avec Express 4, il aurait fallu les écrire partout.
- **Méthodes en fonctions fléchées** (`signup = async (...) => {}`) : elles gardent le `this` de la classe quand le routeur les appelle « détachées ». Avec une méthode classique, `this.service` serait `undefined`.

## Les statuts HTTP

| Statut | Quand |
|---|---|
| 200 OK | lecture ou modification réussie |
| 201 Created | une ressource a été créée (inscription, personnage, nouveau métier) |
| 204 No Content | suppression réussie, rien à renvoyer |

Le `PUT` des métiers renvoie **201** si le métier vient d'être ajouté, **200** s'il a été mis à jour. Le service indique lequel avec `created`.
