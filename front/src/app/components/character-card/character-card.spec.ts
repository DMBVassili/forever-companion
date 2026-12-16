import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import { CharacterCard } from './character-card'
import { Character } from '../../services/character'

const MAGNI: Character = {
    id: 1,
    name: 'Magni',
    level: 40,
    role: null,
    race: { id: 2, name: 'Nain', faction: { id: 1, name: 'Alliance' } },
    wowClass: { id: 2, name: 'Paladin' },
    ruleSet: { id: 1, name: 'Normal' },
}

describe('CharacterCard', () => {
    let fixture: ComponentFixture<CharacterCard>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CharacterCard],
            providers: [provideRouter([])],
        }).compileComponents()
        fixture = TestBed.createComponent(CharacterCard)
        fixture.componentRef.setInput('character', MAGNI)
        await fixture.whenStable()
    })

    it('affiche le nom et la classe', () => {
        const text = fixture.nativeElement.textContent as string
        expect(text).toContain('Magni')
        expect(text).toContain('Paladin')
    })

    it('utilise la couleur de la faction', () => {
        expect(fixture.nativeElement.querySelector('article').classList).toContain('alliance')
    })

    it('pointe vers la fiche du personnage', () => {
        expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe('/characters/1')
    })
})