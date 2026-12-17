import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { UnauthorizedError } from './errors.js'

export interface TokenPayload {
    id: number
}

declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload
        }
    }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
    
    const header = req.headers.authorization
    if (!header?.startsWith('Bearer ')) {
        throw new UnauthorizedError('Token manquant')
    }
    const token = header.slice('Bearer '.length).trim()

    let payload: string | jwt.JwtPayload
    try {
        
        payload = jwt.verify(token, process.env.JWT_SECRET!)
    } catch {
        throw new UnauthorizedError('Token invalide ou expiré')
    }
    if (typeof payload === 'string' || typeof payload.id !== 'number') {
        throw new UnauthorizedError('Token invalide')
    }

    req.user = { id: payload.id }
    next()
}