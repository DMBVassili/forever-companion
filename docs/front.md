# Le front Angular

## À quoi ça sert

L'application Angular est le site lui-même : elle tourne **dans le navigateur**, appelle l'API Express (`apiUrl`) et PostgREST (`catalogUrl`), et affiche les résultats.

## Organisation

| Dossier | Contenu |
|---|---|
| `pages/` | une page par route : `home`, `login`, `register`, `characters`, `character-detail` |
| `components/` | composants réutilisables : `character-card` |
| `services/` | accès aux API et état : `auth`, `catalog`, `character`, `character-profession` |
| `guards/` | `authGuard` |
| `interceptors/` | `authInterceptor` |
| `validators/` | règles de formulaire, recopiées de l'API |
| `environments/` | les URLs des API (dev et production) |

Les interfaces sont déclarées dans le fichier du service qui les utilise, pas dans un dossier `models`.

## Les routes

| URL | Page | Protégée |
|---|---|---|
| `/` | `Home` (races par faction) | non |
| `/login` | `Login` | non |
| `/register` | `Register` | non |
| `/characters` | `Characters` (liste + création) | oui |
| `/characters/:id` | `CharacterDetail` (modification, métiers, suppression) | oui |

`withComponentInputBinding()` fait arriver le `:id` de l'URL directement dans `input('id')`.

## L'authentification

- **`AuthService`** : le token est un **signal privé**, initialisé depuis le `localStorage`. Les composants lisent `isLoggedIn()` (un `computed`), mais seul le service peut modifier l'état. Un token périmé est jeté au démarrage, et une déconnexion automatique est programmée à la date `exp`.
- **`authInterceptor`** : ajoute `Authorization: Bearer <token>` **uniquement** aux requêtes vers `apiUrl`. Le token ne doit jamais partir vers un autre serveur. Sur un 401 d'une requête qui portait un token : déconnexion et redirection vers `/login?returnUrl=…`.
- **`authGuard`** : redirige vers `/login` avec un `UrlTree` et le paramètre `returnUrl`. Le guard est un **confort**, pas une sécurité : la vraie barrière est `authMiddleware` côté API.

**Amélioration possible :** le `localStorage` est lisible par un script injecté (XSS). L'alternative professionnelle est un cookie `httpOnly`.

## Lire et écrire

| Besoin | Outil | Pourquoi |
|---|---|---|
| **Lire** (listes, fiche) | `httpResource` | états de chargement et d'erreur intégrés, `reload()`, relance automatique quand un signal de l'URL change |
| **Écrire** (créer, modifier, supprimer) | `HttpClient` | une action ponctuelle, à traiter une fois |

Exemple : `classesForRace(raceId)` reçoit un **signal**. Quand la race change, la requête `race_class?race_id=eq.…` repart toute seule, et la précédente est annulée. Si `raceId` est `null`, l'URL vaut `undefined` et aucune requête ne part.

## Les règles d'affichage

- **Toujours `error()` ou `hasValue()` avant `value()`** : sur une ressource en erreur, `value()` lève une exception, et la page entière casse.
- **`status() === 'loading'`** pour le premier chargement : pendant un `reload()`, le statut est `'reloading'`, et la liste reste affichée au lieu de clignoter.
- **Trois états pour une liste** : chargement, erreur, vide (avec un message), puis les éléments.

## Les formulaires

- **Reactive forms** avec `NonNullableFormBuilder`.
- **Validation front = confort**, validation back = sécurité. Les règles sont recopiées depuis les composants métier de l'API, et l'API garde le dernier mot.
- **`[ngValue]`** sur les `<option>` pour envoyer des **nombres**, pas des chaînes.
- **`getRawValue()`** pour inclure les champs désactivés.
- **Classe filtrée par la race** : la classe est vidée et désactivée quand la race change (`valueChanges` + `takeUntilDestroyed()`).
- **Préremplissage** de la fiche avec un `effect()` + `setValue()` : un `effect` sert à synchroniser des signaux vers un objet qui n'en est pas un (le formulaire).
- **Confirmation de suppression** avec un signal booléen, pas `confirm()` (bloquant, impossible à styler, pénible à tester).
- **Messages de l'API** affichés dans la page grâce à `apiErrorMessage()`.

## Les tests

```bash
docker compose run --rm front npx ng test --watch=false
```

- Chaque spec fournit ce dont le code a besoin : `provideHttpClient()` + `provideHttpClientTesting()` (faux serveur, aucune requête réelle), `provideRouter([])`.
- Un `input.required` reçoit une valeur avec `fixture.componentRef.setInput(...)` avant le premier rendu.
- Pour tester une page qui charge des données : `TestBed.tick()`, puis répondre aux requêtes avec `HttpTestingController`, puis `await fixture.whenStable()`. **Jamais** `whenStable()` avant d'avoir répondu : il attendrait des requêtes qui ne se terminent jamais.
- La logique pure (`buildProfessionOptions`, `countPrimary`) est sortie des composants, et se teste avec deux tableaux.
- **Un bug corrigé = un test qui le reproduit** (exemple : la page « Mes personnages » quand le catalogue est indisponible).

## Docker

- `ng serve --host 0.0.0.0` : sans ça, le serveur n'écoute que sur le `localhost` du conteneur, que le navigateur ne peut pas atteindre.
- Les URLs des environnements sont `localhost:3000` et `localhost:3001` : le code s'exécute dans le **navigateur**, en dehors du réseau Docker, où les noms `api` et `postgrest` n'existent pas.
- `--poll 2000` si le rechargement automatique ne fonctionne pas (Docker sous Windows ou macOS).
