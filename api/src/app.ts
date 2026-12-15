import express from 'express'
import { authRoutes } from './routers/auth.router.js'
import { errMiddleware } from './middlewares/errors.js'
import { authMiddleware } from './middlewares/authenticate.js'
import { characterRoutes } from './routers/character.router.js'

// app.ts DÉCRIT l'application : middlewares, routes, gestion d'erreurs.
// Il n'écoute sur aucun port : supertest pourra l'utiliser tel quel.
export const app = express()

// Transforme le corps JSON des requêtes en objet dans req.body
app.use(express.json())

app.get('/', (_req, res) => {
    res.json({ status: 'ok' })
})

app.use(authRoutes)

app.use('/characters', authMiddleware, characterRoutes)

// TOUJOURS en dernier : il récupère les erreurs de tout ce qui est au-dessus
app.use(errMiddleware)