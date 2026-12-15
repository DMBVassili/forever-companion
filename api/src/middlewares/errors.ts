import type { NextFunction, Request, Response } from 'express'

// Erreur "métier" qui connaît son code HTTP.
// Les services lèvent ces erreurs sans rien savoir d'Express.
export class HttpError extends Error {
    constructor(readonly statusCode: number, message: string) {
        super(message)
        // Nom lisible dans les logs : "ConflictError" plutôt que "Error"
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

// 4 paramètres OBLIGATOIRES : c'est comme ça qu'Express reconnaît un middleware d'erreurs (même si next ne sert pas, d'où le _).
export function errMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
    // Nos erreurs prévues -> leur code et leur message
    if (err instanceof HttpError) {
        res.status(err.statusCode).json({ error: err.message })
        return
    }
    // JSON mal formé dans le corps : express.json() lève une SyntaxError avec status 400
    if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
        res.status(400).json({ error: 'JSON invalide' })
        return
    }
    // Tout le reste est un bug : on le logue en entier, mais on ne renvoie aucun détail au client
    console.error('Erreur inattendue :', err)
    res.status(500).json({ error: 'Erreur interne du serveur' })
}