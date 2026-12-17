import express from 'express'
import cors from 'cors'
import { authRoutes } from './routers/auth.router.js'
import { characterRoutes } from './routers/character.router.js'
import { blizzardRoutes } from './routers/blizzard.router.js'
import { authMiddleware } from './middlewares/authenticate.js'
import { errMiddleware } from './middlewares/errors.js'

export const app = express()

app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? false,
}))

app.use(express.json())

app.get('/', (_req, res) => {
    res.json({ status: 'ok' })
})

app.use(authRoutes)
app.use('/characters', authMiddleware, characterRoutes)
app.use('/blizzard', authMiddleware, blizzardRoutes)

app.use(errMiddleware)