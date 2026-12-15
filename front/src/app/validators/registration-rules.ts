import { AbstractControl, ValidationErrors } from '@angular/forms'

// MÊMES règles que api/src/components/registration-rules.ts.
// Front = confort (erreur immédiate) ; back = sécurité (dernier mot, le front se contourne).
// Si une règle change, la modifier DES DEUX CÔTÉS.
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const PSEUDO_REGEX = /^[\p{L}\p{N}_-]{3,20}$/u

export function passwordValidator(control: AbstractControl<string>): ValidationErrors | null {
    const value = control.value ?? ''
    const ok = value.length >= 8
        && new TextEncoder().encode(value).length <= 72   // limite bcrypt, en octets
        && /\p{L}/u.test(value)
        && /\d/.test(value)
    return ok ? null : { password: true }
}