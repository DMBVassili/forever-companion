import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { UnauthorizedError } from './errors.js'

// Ce qu'on met dans le token (et donc ce qu'on retrouve dans req.user)
export interface TokenPayload {
    id: number
}

// On ajoute "user" au type Request d'Express, pour tout le projet.
// Sans ça, req.user = ... serait une erreur TypeScript.
declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload
        }
    }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
    // Format attendu : "Authorization: Bearer <token>"
    const header = req.headers.authorization
    if (!header?.startsWith('Bearer ')) {
        throw new UnauthorizedError('Token manquant')
    }
    const token = header.slice('Bearer '.length).trim()

    let payload: string | jwt.JwtPayload
    try {
        // verify contrôle la SIGNATURE (le token vient bien de nous) et l'EXPIRATION
        payload = jwt.verify(token, process.env.JWT_SECRET!)
    } catch {
        throw new UnauthorizedError('Token invalide ou expiré')
    }

    // On ne fait pas confiance à la forme du contenu : on vérifie
    if (typeof payload === 'string' || typeof payload.id !== 'number') {
        throw new UnauthorizedError('Token invalide')
    }

    req.user = { id: payload.id }
    next()
}