import { Router } from 'express'
import { CharacterController } from '../controllers/character.controller.js'
import { characterProfessionRoutes } from './character-profession.router.js'

export const characterRoutes = Router()
const controller = new CharacterController()

characterRoutes.post('/import', controller.importFromBlizzard)
characterRoutes.get('/', controller.list)
characterRoutes.post('/', controller.create)
characterRoutes.get('/:id', controller.getOne)
characterRoutes.patch('/:id', controller.update)
characterRoutes.delete('/:id', controller.remove)
characterRoutes.use('/:id/professions', characterProfessionRoutes)