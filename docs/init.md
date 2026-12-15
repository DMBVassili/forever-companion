
# Étape 1 : la structure du projet

Crée cette arborescence :
```
wow-companion/
├── api/            ← le back Express/TypeORM (même organisation que typexpress)
├── compose.yml
├── .env
├── .env.sample
└── .gitignore
```

Lancer un dépot git à la racine avec git init

Dans le .gitignore ajouter node_modules .env et tout ce que vous voulez

# Étape 2 : initialiser l'API dans un conteneur node

Dans le terminal se déplacer dans api/ et ouvrir un conteneur
```
docker run -u 1000:1000 --rm -w /app -v $(pwd):/app -it node:slim bash
```

Puis installation des dépendances et initialisation du package.json

```
npm init -y
npm install express typeorm reflect-metadata pg dotenv # Dependances
npm install -D typescript tsx @types/node @types/express vitest # Dev Dependances
```