import type { Request, Response } from 'express'
import { CharacterService } from '../services/character.service.js'

export class CharacterController {

    private service = new CharacterService()

    list = async (req: Request, res: Response) => {
        res.json(await this.service.findMine(req.user!.id))
    }

    getOne = async (req: Request, res: Response) => {
        res.json(await this.service.findOne(req.user!.id, req.params.id))
    }

    create = async (req: Request, res: Response) => {
        const character = await this.service.create(req.user!.id, req.body ?? {})
        res.status(201).json(character)
    }

    update = async (req: Request, res: Response) => {
        const character = await this.service.update(req.user!.id, req.params.id, req.body ?? {})
        res.json(character)
    }

    remove = async (req: Request, res: Response) => {
        await this.service.remove(req.user!.id, req.params.id)
        res.sendStatus(204)
    }
}