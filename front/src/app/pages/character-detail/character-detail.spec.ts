import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter } from '@angular/router'
import { CharacterDetail } from './character-detail'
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

describe('CharacterDetail', () => {
    let fixture: ComponentFixture<CharacterDetail>
    let http: HttpTestingController

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CharacterDetail],
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
        }).compileComponents()

        fixture = TestBed.createComponent(CharacterDetail)
        http = TestBed.inject(HttpTestingController)
    })

    async function load(id: string, respond: (url: string) => [unknown, { status: number; statusText: string }?]) {
        fixture.componentRef.setInput('id', id)
        fixture.detectChanges()
        TestBed.tick()
        http.match(() => true).forEach((req) => {
            const [body, options] = respond(req.request.url)
            req.flush(body as never, options)
        })
        await fixture.whenStable()
        fixture.detectChanges()
    }

    it('affiche Personnage introuvable sur un 404', async () => {
        await load('99', (url) =>
            url.endsWith('/characters/99')
                ? [{ error: 'Personnage introuvable' }, { status: 404, statusText: 'Not Found' }]
                : [[]],
        )
        expect(fixture.nativeElement.textContent).toContain('Personnage introuvable')
    })

    it('préremplit le formulaire avec le personnage', async () => {
        await load('1', (url) => (url.endsWith('/characters/1') ? [MAGNI] : [[]]))
        expect(fixture.componentInstance.editForm.getRawValue()).toEqual({ name: 'Magni', level: 40 })
    })

    it('demande une confirmation avant de supprimer', async () => {
        await load('1', (url) => (url.endsWith('/characters/1') ? [MAGNI] : [[]]))

        fixture.nativeElement.querySelector('.delete-button').click()
        fixture.detectChanges()

        expect(fixture.nativeElement.textContent).toContain('Supprimer définitivement Magni ?')
        expect(fixture.nativeElement.querySelector('.confirm-delete')).toBeTruthy()
    })
})