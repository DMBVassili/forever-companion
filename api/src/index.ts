import 'reflect-metadata'
import 'dotenv/config'
import { AppDataSource } from './data-source.js'
import { app } from './app.js'

// index.ts DÉMARRE l'application : connexion à la base, puis écoute
const port = Number(process.env.PORT ?? 3000)

AppDataSource.initialize()
    .then(() => {
        console.log('Connexion à Postgres OK')
        app.listen(port, () => console.log(`API démarrée sur le port ${port}`))
    })
    .catch((error) => console.error('Impossible de se connecter à Postgres :', error))