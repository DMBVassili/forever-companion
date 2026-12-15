import type { Request, Response } from 'express'
import { CharacterProfessionService } from '../services/character-profession.service.js'

export class CharacterProfessionController {

    private service = new CharacterProfessionService()

    // req.params.id vient du routeur PARENT (/characters/:id), visible grâce à mergeParams

    list = async (req: Request, res: Response) => {
        res.json(await this.service.list(req.user!.id, req.params.id))
    }

    upsert = async (req: Request, res: Response) => {
        const { created, link } = await this.service.upsert(
            req.user!.id, req.params.id, req.params.professionId, req.body ?? {},
        )
        // Convention REST du PUT : 201 si la ressource vient d'être créée, 200 si elle a été mise à jour
        res.status(created ? 201 : 200).json(link)
    }

    remove = async (req: Request, res: Response) => {
        await this.service.remove(req.user!.id, req.params.id, req.params.professionId)
        res.sendStatus(204)
    }
}