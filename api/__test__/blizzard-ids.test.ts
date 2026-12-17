import { describe, expect, it } from 'vitest'
import { convertBlizzardIds, toIdMap, type BlizzardIdMaps } from '../src/components/blizzard-ids.js'

const MAPS: BlizzardIdMaps = {
    races: new Map([[3, 2], [95, 5]]),
    classes: new Map([[7, 6], [11, 9]]),
    ruleSets: new Map([[2, 1], [15, 4]]),
}

describe('toIdMap', () => {
    it('associe l\'id Blizzard à l\'id local et ignore les lignes non reliées', () => {
        const map = toIdMap([
            { id: 1, blizzardId: 10 },
            { id: 2, blizzardId: null },
            { id: 3, blizzardId: 30 },
        ])
        expect([...map]).toEqual([[10, 1], [30, 3]])
    })
})

describe('convertBlizzardIds', () => {
    it('convertit les ids Blizzard en ids locaux', () => {
        expect(convertBlizzardIds({ raceId: 3, classId: 7, rulesetId: 15 }, MAPS)).toEqual({
            valid: true,
            data: { raceId: 2, wowClassId: 6, ruleSetId: 4 },
        })
    })

    it('signale une race non reliée', () => {
        expect(convertBlizzardIds({ raceId: 99, classId: 7, rulesetId: 2 }, MAPS)).toEqual({
            valid: false,
            missing: ['race Blizzard #99'],
        })
    })

    it('liste tout ce qui manque à la fois', () => {
        const result = convertBlizzardIds({ raceId: 99, classId: 98, rulesetId: 97 }, MAPS)
        expect(result.valid).toBe(false)
        if (!result.valid) expect(result.missing).toHaveLength(3)
    })
})