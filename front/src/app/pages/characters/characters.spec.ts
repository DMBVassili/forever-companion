import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing'
import { Characters } from './characters'

describe('Characters', () => {
    let fixture: ComponentFixture<Characters>
    let http: HttpTestingController

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Characters],
            providers: [provideHttpClient(), provideHttpClientTesting()],
        }).compileComponents()

        fixture = TestBed.createComponent(Characters)
        http = TestBed.inject(HttpTestingController)
    })

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy()
    })

    it('affiche un message si le catalogue est indisponible', async () => {
        fixture.detectChanges()
        TestBed.tick()

        http.expectOne((req) => req.url.includes('/rule_set'))
            .flush('Erreur', { status: 500, statusText: 'Server Error' })
        http.match(() => true).forEach((req) => req.flush([]))

        await fixture.whenStable()
        fixture.detectChanges()

        expect(fixture.nativeElement.textContent).toContain('catalogue est indisponible')
    })
})