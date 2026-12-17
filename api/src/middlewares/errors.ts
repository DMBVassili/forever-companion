import type { NextFunction, Request, Response } from 'express'


export class HttpError extends Error {
    constructor(readonly statusCode: number, message: string) {
        super(message)
       
        this.name = this.constructor.name
    }
}

export class BadRequestError extends HttpError {
    constructor(message = 'Requête invalide') { super(400, message) }
}
export class ValidationError extends HttpError {
    constructor(message = 'Données invalides') { super(400, message) }
}
export class UnauthorizedError extends HttpError {
    constructor(message = 'Non authentifié') { super(401, message) }
}
export class ForbiddenError extends HttpError {
    constructor(message = 'Accès interdit') { super(403, message) }
}
export class NotFoundError extends HttpError {
    constructor(message = 'Introuvable') { super(404, message) }
}
export class ConflictError extends HttpError {
    constructor(message = 'Conflit') { super(409, message) }
}


export function errMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
    // Nos erreurs prévues -> leur code et leur message
    if (err instanceof HttpError) {
        res.status(err.statusCode).json({ error: err.message })
        return
    }
 
    if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
        res.status(400).json({ error: 'JSON invalide' })
        return
    }
    
    console.error('Erreur inattendue :', err)
    res.status(500).json({ error: 'Erreur interne du serveur' })
}