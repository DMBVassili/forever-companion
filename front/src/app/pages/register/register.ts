import { Component, inject, signal } from '@angular/core'
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { Router, RouterLink } from '@angular/router'
import { AuthService, apiErrorMessage } from '../../services/auth'
import { EMAIL_REGEX, PSEUDO_REGEX, passwordValidator } from '../../validators/registration-rules'

@Component({
    selector: 'app-register',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './register.html',
    styleUrl: './register.scss',
})
export class Register {

    private auth = inject(AuthService)
    private router = inject(Router)

    // NonNullable : un reset() remet '' et pas null -> les valeurs restent des string
    readonly form = inject(NonNullableFormBuilder).group({
        email: ['', [Validators.required, Validators.pattern(EMAIL_REGEX)]],
        pseudo: ['', [Validators.required, Validators.pattern(PSEUDO_REGEX)]],
        password: ['', [Validators.required, passwordValidator]],
    })

    readonly apiError = signal<string | null>(null)
    readonly submitting = signal(false)

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched()   // affiche les erreurs de tous les champs
            return
        }
        this.submitting.set(true)
        this.apiError.set(null)

        this.auth.register(this.form.getRawValue()).subscribe({
            next: () => this.router.navigate(['/login'], { queryParams: { registered: 1 } }),
            error: (error: unknown) => {
                this.apiError.set(apiErrorMessage(error))   // ex. "Email déjà utilisé"
                this.submitting.set(false)
            },
        })
    }
}