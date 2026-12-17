import { Router } from 'express'
import { blizzard } from '../services/blizzard.client.js'

export const blizzardRoutes = Router()

blizzardRoutes.get('/rulesets', async (_req, res) => {
    const index = await blizzard.wowForever.rulesets()
    const rulesets = await Promise.all(
        index.rulesets.map(({ id }) => blizzard.wowForever.ruleset(id)),
    )
    res.json(rulesets.map(({ id, name, status }) => ({ id, name, status: status.type })))
})

blizzardRoutes.get('/races', async (_req, res) => {
    res.json(await blizzard.wowForever.playableRaces())
})

blizzardRoutes.get('/classes', async (_req, res) => {
    res.json(await blizzard.wowForever.playableClasses())
})