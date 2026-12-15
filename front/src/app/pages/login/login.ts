import { Component, inject, signal } from '@angular/core'
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router, RouterLink } from '@angular/router'
import { AuthService, apiErrorMessage } from '../../services/auth'

@Component({
    selector: 'app-login',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './login.html',
    styleUrl: './login.scss',
})
export class Login {

    private auth = inject(AuthService)
    private router = inject(Router)
    private query = inject(ActivatedRoute).snapshot.queryParamMap

    readonly justRegistered = this.query.has('registered')

    // Au login, pas de règles de format : juste "rempli".
    // Inutile de dire à quelqu'un que son ANCIEN mot de passe ne respecte plus les règles.
    readonly form = inject(NonNullableFormBuilder).group({
        email: ['', Validators.required],
        password: ['', Validators.required],
    })

    readonly apiError = signal<string | null>(null)
    readonly submitting = signal(false)

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched()
            return
        }
        this.submitting.set(true)
        this.apiError.set(null)

        this.auth.login(this.form.getRawValue()).subscribe({
            next: () => this.router.navigateByUrl(this.safeReturnUrl()),
            error: (error: unknown) => {
                this.apiError.set(apiErrorMessage(error))   // "Identifiants invalides"
                this.submitting.set(false)
            },
        })
    }

    // On n'accepte qu'un chemin INTERNE ("/characters"), jamais "//site.com" ou "https://..."
    private safeReturnUrl(): string {
        const url = this.query.get('returnUrl')
        return url && url.startsWith('/') && !url.startsWith('//') ? url : '/characters'
    }
}