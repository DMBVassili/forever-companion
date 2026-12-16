# Les middlewares

## À quoi ça sert

Un middleware est une fonction qui s'exécute **entre la réception de la requête et le contrôleur**. Il peut lire ou modifier la requête, la refuser, ou passer la main au suivant avec `next()`.

## Dans le projet

| Middleware | Fichier | Rôle |
|---|---|---|
| `cors(...)` | paquet `cors` | autorise le front (`CORS_ORIGIN`) à appeler l'API |
| `express.json()` | Express | transforme le corps JSON en objet dans `req.body` |
| `authMiddleware` | `middlewares/authenticate.ts` | vérifie le token et dépose `req.user` |
| `errMiddleware` | `middlewares/errors.ts` | transforme toutes les erreurs en réponse JSON |

## `authMiddleware`

1. Lit l'en-tête `Authorization: Bearer <token>`.
2. Vérifie le token avec `jwt.verify` : **signature** (il vient bien de nous) et **expiration**.
3. Vérifie que le contenu a la forme attendue (`id` numérique).
4. Dépose `req.user = { id }`, puis appelle `next()`.

Token absent, invalide ou expiré → `UnauthorizedError` (401).

Le type `Request` d'Express est complété pour tout le projet avec `declare global { namespace Express { interface Request { user?: TokenPayload } } }`.

**Différence avec typexpress :** 401 au lieu de 498. 498 n'est pas un code HTTP standard. Et on lève une erreur au lieu de répondre directement : toutes les erreurs passent ainsi par le même endroit, avec le même format JSON.

## `errMiddleware`

Un middleware d'erreurs a **4 paramètres** `(err, req, res, next)` : c'est comme ça qu'Express le reconnaît.

| Erreur reçue | Réponse |
|---|---|
| `HttpError` (et ses sous-classes) | son statut, et `{ error: message }` |
| `SyntaxError` de `express.json()` (JSON mal formé) | 400, `{ error: 'JSON invalide' }` |
| tout le reste (un bug) | log complet côté serveur, 500 avec un message neutre |

Les détails d'une erreur 500 ne sont **jamais** renvoyés au client : ils peuvent révéler des noms de tables, de colonnes ou de fichiers.

Les classes d'erreur :

| Classe | Statut |
|---|---|
| `BadRequestError`, `ValidationError` | 400 |
| `UnauthorizedError` | 401 |
| `ForbiddenError` | 403 |
| `NotFoundError` | 404 |
| `ConflictError` | 409 |

Les services lèvent ces erreurs **sans rien savoir d'Express**.

## CORS

Le navigateur bloque les requêtes d'une origine vers une autre (`localhost:4200` → `localhost:3000`), sauf si le serveur l'autorise avec l'en-tête `Access-Control-Allow-Origin`.

- **Seule l'origine du front est autorisée**, lue dans `CORS_ORIGIN` (jamais `*`).
- **Fermé par défaut** : `origin: process.env.CORS_ORIGIN?.split(',') ?? false`. Sans le `?? false`, une variable absente donnerait `*`.
- **Une requête avec l'en-tête `Authorization` déclenche un preflight `OPTIONS`** : c'est pour ça que `cors` est branché avant `authMiddleware`.
- **CORS protège les utilisateurs, pas le serveur** : `curl` ignore CORS et reçoit les données. C'est le navigateur qui refuse de les donner au JavaScript d'un autre site. La vraie protection du serveur reste le token.

PostgREST a son propre réglage : `PGRST_SERVER_CORS_ALLOWED_ORIGINS` dans `compose.yml`.
