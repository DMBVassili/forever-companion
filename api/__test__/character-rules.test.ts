import { describe, expect, it } from 'vitest'
import {
    isValidCharacterName, normalizeCharacterName, isValidLevel, isValidId,
    validateCharacterCreation, validateCharacterUpdate, MAX_LEVEL,
} from '../src/components/character-rules.js'

describe('isValidCharacterName', () => {
    it.each(['Arthas', 'Jo', 'Élune', 'Grommashxxx'])('accepte %s', (name) => {
        expect(isValidCharacterName(name)).toBe(true)
    })
    it.each(['A', 'Abcdefghijklm', 'Arthas2', 'Grom Hurlenfer', 'Jaina-Portvaillant', '', 42])('refuse %s', (name) => {
        expect(isValidCharacterName(name)).toBe(false)
    })
})

describe('normalizeCharacterName', () => {
    it('met une majuscule puis des minuscules', () => {
        expect(normalizeCharacterName('aRtHaS')).toBe('Arthas')
        expect(normalizeCharacterName('éLUNE')).toBe('Élune')
    })
})

describe('isValidLevel', () => {
    it.each([1, 30, MAX_LEVEL])('accepte %s', (level) => {
        expect(isValidLevel(level)).toBe(true)
    })
    it.each([0, MAX_LEVEL + 1, -5, 10.5, '10', NaN, undefined])('refuse %s', (level) => {
        expect(isValidLevel(level)).toBe(false)
    })
})

describe('isValidId', () => {
    it.each([0, -1, 1.5, '3', null])('refuse %s', (id) => {
        expect(isValidId(id)).toBe(false)
    })
})

describe('validateCharacterCreation', () => {
    const valide = { name: 'thrall', level: 60, raceId: 1, wowClassId: 6, ruleSetId: 1 }

    it('renvoie les données nettoyées et ignore les champs inconnus', () => {
        const result = validateCharacterCreation({ ...valide, userId: 999, user: { id: 999 } })
        expect(result).toEqual({
            valid: true,
            data: { name: 'Thrall', level: 60, raceId: 1, wowClassId: 6, ruleSetId: 1 },
        })
    })

    it('liste toutes les erreurs', () => {
        const result = validateCharacterCreation({ name: 'x', level: 99 })
        expect(result.valid).toBe(false)
        if (!result.valid) expect(result.errors).toHaveLength(5)
    })
})

describe('validateCharacterUpdate', () => {
    it('ne garde que les champs envoyés', () => {
        expect(validateCharacterUpdate({ level: 42 })).toEqual({ valid: true, data: { level: 42 } })
    })
    it('refuse un body vide', () => {
        expect(validateCharacterUpdate({}).valid).toBe(false)
    })
    it('refuse un niveau hors bornes même si le nom est bon', () => {
        expect(validateCharacterUpdate({ name: 'Arthas', level: 61 }).valid).toBe(false)
    })
})