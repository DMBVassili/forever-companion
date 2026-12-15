import express from 'express'
import cors from 'cors'
import { authRoutes } from './routers/auth.router.js'
import { errMiddleware } from './middlewares/errors.js'
import { authMiddleware } from './middlewares/authenticate.js'
import { characterRoutes } from './routers/character.router.js'

// app.ts DÉCRIT l'application : middlewares, routes, gestion d'erreurs.
// Il n'écoute sur aucun port : supertest pourra l'utiliser tel quel.
export const app = express()

// CORS EN PREMIER : il doit répondre aux requêtes OPTIONS (preflight) AVANT que authMiddleware ne les refuse faute de token.
// Origines autorisées : celles du .env (séparées par des virgules si plusieurs).
// Si la variable manque -> false = AUCUNE origine autorisée (fermé par défaut).
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? false,
}))

// Transforme le corps JSON des requêtes en objet dans req.body
app.use(express.json())

app.get('/', (_req, res) => {
    res.json({ status: 'ok' })
})

app.use(authRoutes)

app.use('/characters', authMiddleware, characterRoutes)

// TOUJOURS en dernier : il récupère les erreurs de tout ce qui est au-dessus
app.use(errMiddleware)