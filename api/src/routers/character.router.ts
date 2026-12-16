import { Router } from 'express'
import { CharacterController } from '../controllers/character.controller.js'
import { characterProfessionRoutes } from './character-profession.router.js'

export const characterRoutes = Router()
const controller = new CharacterController()

characterRoutes.get('/', controller.list)
characterRoutes.get('/:id', controller.getOne)
characterRoutes.post('/', controller.create)
characterRoutes.patch('/:id', controller.update)
characterRoutes.delete('/:id', controller.remove)
characterRoutes.use('/:id/professions', characterProfessionRoutes)