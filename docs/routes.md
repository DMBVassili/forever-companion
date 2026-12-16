# Les routes

## À quoi ça sert

Un routeur associe une **méthode HTTP et une URL** à une méthode de contrôleur. Il dit seulement « quelle URL appelle quoi ».

## Les routes de l'API

| Méthode | URL | Protégée | Rôle |
|---|---|---|---|
| GET | `/` | non | santé de l'API |
| POST | `/register` | non | inscription |
| POST | `/login` | non | connexion, renvoie `{ token }` |
| GET | `/characters` | oui | mes personnages |
| POST | `/characters` | oui | créer un personnage |
| GET | `/characters/:id` | oui | un de mes personnages |
| PATCH | `/characters/:id` | oui | modifier le nom ou le niveau |
| DELETE | `/characters/:id` | oui | supprimer |
| GET | `/characters/:id/professions` | oui | les métiers d'un de mes personnages |
| PUT | `/characters/:id/professions/:professionId` | oui | ajouter ou mettre à jour un métier (`{ skillLevel }`) |
| DELETE | `/characters/:id/professions/:professionId` | oui | retirer un métier |

## L'ordre dans `app.ts`

```ts
app.use(cors(...))
app.use(express.json())
app.get('/', ...)
app.use(authRoutes)
app.use('/characters', authMiddleware, characterRoutes)
app.use(errMiddleware)
```

Express fait passer chaque requête par les middlewares **dans l'ordre où ils sont déclarés** :

- **CORS en premier** : il doit répondre aux requêtes `OPTIONS` (preflight) avant que `authMiddleware` ne les refuse faute de token ;
- **`express.json()` avant les routes** : sinon `req.body` est vide ;
- **`authMiddleware` devant `/characters`** : toutes les routes du routeur sont protégées d'un coup ;
- **le middleware d'erreurs en dernier** : il récupère les erreurs de tout ce qui est au-dessus.

## Les choix d'URL et de méthode

- **`PATCH` pour modifier un personnage** : on n'envoie que les champs à changer. `PUT` voudrait dire « remplace tout ».
- **`PUT` pour les métiers** : le client connaît déjà l'identifiant complet de la ressource (le couple personnage/métier). `PUT` veut dire « mets cette ressource dans cet état ». Il est **idempotent** : envoyer deux fois la même requête donne le même résultat, sans doublon.
- **Routes imbriquées** (`/characters/:id/professions`) : un métier n'existe qu'à travers un personnage. L'URL le dit.

## Le routeur imbriqué

```ts
export const characterProfessionRoutes = Router({ mergeParams: true })
characterRoutes.use('/:id/professions', characterProfessionRoutes)
```

`mergeParams: true` permet au sous-routeur de voir le `:id` du routeur parent. Sans lui, `req.params.id` serait `undefined`.

Les chemins d'un routeur sont **relatifs** à l'endroit où il est monté : `'/'` dans `characterRoutes` correspond à `/characters`.

## Les scénarios de test

Le dossier `api/rest/` contient des fichiers `.rest` (extension VS Code *REST Client*) qui enchaînent les requêtes : comptes A et B, connexion, récupération des ids du catalogue via PostgREST, puis les cas nominaux et les cas d'erreur.
