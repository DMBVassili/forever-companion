import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter } from '@angular/router'
import { Login } from './login'

describe('Login', () => {
    let fixture: ComponentFixture<Login>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Login],   // composant standalone : il s'importe
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
        }).compileComponents()

        fixture = TestBed.createComponent(Login)
        fixture.detectChanges()
    })

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy()
    })
})