import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter } from '@angular/router'
import { Register } from './register'

describe('Register', () => {
    let fixture: ComponentFixture<Register>

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Register],   // composant standalone : il s'importe
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
        }).compileComponents()

        fixture = TestBed.createComponent(Register)
        fixture.detectChanges()
    })

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy()
    })
})