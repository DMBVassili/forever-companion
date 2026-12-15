import type { Request, Response } from 'express'
import { AuthenticateService } from '../services/authenticate.service.js'

// Le contrôleur TRADUIT : HTTP -> appel de service -> réponse HTTP.
// Aucune règle métier ici, et aucun try/catch : Express 5 transmet les erreurs async au middleware d'erreurs.
export class AuthController {

    private service = new AuthenticateService()

    // Fonctions fléchées : elles gardent le "this" de la classe, même quand le routeur les appelle "détachées" (router.post('/x', controller.signup)).
    // Avec une méthode classique, this serait undefined -> this.service planterait.
    signup = async (req: Request, res: Response) => {
        // ?? {} : sans en-tête Content-Type JSON, req.body est undefined en Express 5
        const { email, pseudo, password } = req.body ?? {}
        const user = await this.service.signup(email, pseudo, password)
        res.status(201).json(user)   // 201 Created : une ressource a été créée
    }

    signin = async (req: Request, res: Response) => {
        const { email, password } = req.body ?? {}
        const result = await this.service.signin(email, password)
        res.status(200).json(result)
    }
}