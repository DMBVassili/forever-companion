import { Router } from 'express'
import { CharacterController } from '../controllers/character.controller.js'

export const characterRoutes = Router()
const controller = new CharacterController()

characterRoutes.get('/', controller.list)
characterRoutes.post('/', controller.create)
characterRoutes.patch('/:id', controller.update)    // PATCH : modification partielle
characterRoutes.delete('/:id', controller.remove)