import { describe, expect, it } from 'vitest'
import { isValidSkillLevel, canSetProfession, MAX_SKILL_LEVEL } from '../src/components/profession-rules.js'

describe('isValidSkillLevel', () => {
    it.each([1, 150, MAX_SKILL_LEVEL])('accepte %s', (level) => {
        expect(isValidSkillLevel(level)).toBe(true)
    })
    it.each([0, MAX_SKILL_LEVEL + 1, -1, 12.5, '150', null, undefined])('refuse %s', (level) => {
        expect(isValidSkillLevel(level)).toBe(false)
    })
})

describe('canSetProfession', () => {
    it('accepte un 1er et un 2e métier principal', () => {
        expect(canSetProfession({ isPrimary: true, alreadyKnown: false, primaryCount: 0 })).toBe(true)
        expect(canSetProfession({ isPrimary: true, alreadyKnown: false, primaryCount: 1 })).toBe(true)
    })

    it('refuse un 3e métier principal', () => {
        expect(canSetProfession({ isPrimary: true, alreadyKnown: false, primaryCount: 2 })).toBe(false)
    })

    it('accepte la MISE À JOUR d\'un métier principal même avec 2 principaux', () => {
        expect(canSetProfession({ isPrimary: true, alreadyKnown: true, primaryCount: 2 })).toBe(true)
    })

    it('accepte toujours un métier secondaire', () => {
        expect(canSetProfession({ isPrimary: false, alreadyKnown: false, primaryCount: 2 })).toBe(true)
    })
})