import { TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { CharacterProfession, CharacterProfessionService, buildProfessionOptions, countPrimary } from './character-profession'
import { Profession } from './catalog'

const FORGE: Profession = { id: 1, name: 'Forge', type: 'principal' }
const MINAGE: Profession = { id: 2, name: 'Minage', type: 'principal' }
const ALCHIMIE: Profession = { id: 3, name: 'Alchimie', type: 'principal' }
const CUISINE: Profession = { id: 4, name: 'Cuisine', type: 'secondaire' }
const CATALOG = [ALCHIMIE, FORGE, MINAGE, CUISINE]

function known(...professions: Profession[]): CharacterProfession[] {
    return professions.map((profession) => ({
        characterId: 1,
        professionId: profession.id,
        skillLevel: 1,
        profession,
    }))
}

describe('CharacterProfessionService', () => {
    it('should be created', () => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideHttpClientTesting()],
        })
        expect(TestBed.inject(CharacterProfessionService)).toBeTruthy()
    })
})

describe('countPrimary', () => {
    it('ne compte que les métiers principaux', () => {
        expect(countPrimary(known(FORGE, CUISINE))).toBe(1)
    })
})

describe('buildProfessionOptions', () => {
    it('propose tout le catalogue à un personnage sans métier', () => {
        const options = buildProfessionOptions(CATALOG, [])
        expect(options).toHaveLength(4)
        expect(options.every((option) => !option.disabled)).toBe(true)
    })

    it('retire les métiers déjà appris', () => {
        const ids = buildProfessionOptions(CATALOG, known(FORGE)).map((option) => option.id)
        expect(ids).not.toContain(FORGE.id)
        expect(ids).toHaveLength(3)
    })

    it('désactive les principaux quand il y en a déjà 2, mais pas les secondaires', () => {
        const options = buildProfessionOptions(CATALOG, known(FORGE, MINAGE))
        expect(options.find((option) => option.id === ALCHIMIE.id)?.disabled).toBe(true)
        expect(options.find((option) => option.id === CUISINE.id)?.disabled).toBe(false)
    })

    it('ne désactive rien avec un seul principal', () => {
        const options = buildProfessionOptions(CATALOG, known(FORGE))
        expect(options.some((option) => option.disabled)).toBe(false)
    })

    it('un métier retiré revient dans la liste', () => {
        const before = buildProfessionOptions(CATALOG, known(FORGE, MINAGE)).map((option) => option.id)
        const after = buildProfessionOptions(CATALOG, known(FORGE)).map((option) => option.id)
        expect(before).not.toContain(MINAGE.id)
        expect(after).toContain(MINAGE.id)
    })
})