import { describe, expect, it } from 'vitest'
import {
    blizzardProfessionType,
    convertBlizzardProfessions,
    skillLevelOf,
} from '../src/components/blizzard-professions.js'

const ID_MAP = new Map([[164, 2], [186, 7], [185, 10]])

describe('skillLevelOf', () => {
    it('prend skill_points quand il est sur le métier', () => {
        expect(skillLevelOf({ profession: { id: 164, name: 'Forge' }, skill_points: 150 })).toBe(150)
    })

    it('prend le plus haut des paliers sinon', () => {
        expect(skillLevelOf({
            profession: { id: 164, name: 'Forge' },
            tiers: [{ skill_points: 75 }, { skill_points: 210 }, { skill_points: 120 }],
        })).toBe(210)
    })

    it('préfère skill_points aux paliers quand les deux existent', () => {
        expect(skillLevelOf({
            profession: { id: 164, name: 'Forge' },
            skill_points: 180,
            tiers: [{ skill_points: 75 }],
        })).toBe(180)
    })

    it('renvoie null sans aucune information de niveau', () => {
        expect(skillLevelOf({ profession: { id: 164, name: 'Forge' } })).toBeNull()
        expect(skillLevelOf({ profession: { id: 164, name: 'Forge' }, tiers: [] })).toBeNull()
    })
})

describe('convertBlizzardProfessions', () => {
    it('gère un personnage sans métier principal', () => {
        const result = convertBlizzardProfessions(
            { secondaries: [{ profession: { id: 185, name: 'Cuisine' }, skill_points: 75 }] },
            ID_MAP,
        )
        expect(result.professions).toEqual([{ professionId: 10, skillLevel: 75 }])
        expect(result.unlinked).toEqual([])
    })

    it('gère un personnage sans aucun métier', () => {
        expect(convertBlizzardProfessions({}, ID_MAP)).toEqual({ professions: [], unlinked: [], withoutLevel: [] })
    })

    it('convertit principaux et secondaires dans tes ids', () => {
        const result = convertBlizzardProfessions(
            {
                primaries: [
                    { profession: { id: 164, name: 'Forge' }, skill_points: 150 },
                    { profession: { id: 186, name: 'Minage' }, tiers: [{ skill_points: 120 }] },
                ],
                secondaries: [{ profession: { id: 185, name: 'Cuisine' }, skill_points: 75 }],
            },
            ID_MAP,
        )
        expect(result.professions).toEqual([
            { professionId: 2, skillLevel: 150 },
            { professionId: 7, skillLevel: 120 },
            { professionId: 10, skillLevel: 75 },
        ])
    })

    it('signale un métier non relié sans bloquer les autres', () => {
        const result = convertBlizzardProfessions(
            {
                primaries: [
                    { profession: { id: 164, name: 'Forge' }, skill_points: 150 },
                    { profession: { id: 999, name: 'Archéologie' }, skill_points: 50 },
                ],
            },
            ID_MAP,
        )
        expect(result.professions).toEqual([{ professionId: 2, skillLevel: 150 }])
        expect(result.unlinked).toEqual(['Archéologie'])
    })

    it('utilise l\'id quand le nom est absent', () => {
        const result = convertBlizzardProfessions(
            { primaries: [{ profession: { id: 999, name: null }, skill_points: 1 }] },
            ID_MAP,
        )
        expect(result.unlinked).toEqual(['#999'])
    })

    it('met de côté un métier sans niveau', () => {
        const result = convertBlizzardProfessions(
            { primaries: [{ profession: { id: 164, name: 'Forge' } }] },
            ID_MAP,
        )
        expect(result.withoutLevel).toEqual(['Forge'])
    })
})

describe('blizzardProfessionType', () => {
    it.each([
        ['PRIMARY', 'principal'],
        ['SECONDARY', 'secondaire'],
        ['ARCHAEOLOGY', null],
    ])('%s -> %s', (input, expected) => {
        expect(blizzardProfessionType(input)).toBe(expected)
    })
})