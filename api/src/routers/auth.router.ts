import { Router } from 'express'
import { AuthController } from '../controllers/auth.controller.js'

// Le routeur dit seulement QUELLE URL appelle QUOI
export const authRoutes = Router()
const controller = new AuthController()

authRoutes.post('/register', controller.signup)
authRoutes.post('/login', controller.signin)