import { Router } from 'express'
import { CharacterProfessionController } from '../controllers/character-profession.controller.js'

// mergeParams: true -> ce routeur voit les paramètres de l'URL PARENTE (:id).
// Sans ça, req.params ne contiendrait que :professionId, et req.params.id serait undefined.
export const characterProfessionRoutes = Router({ mergeParams: true })
const controller = new CharacterProfessionController()

characterProfessionRoutes.get('/', controller.list)
characterProfessionRoutes.put('/:professionId', controller.upsert)
characterProfessionRoutes.delete('/:professionId', controller.remove)