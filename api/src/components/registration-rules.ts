// Composant métier : fonctions PURES (pas de base, pas d'Express).
// Même entrée = même résultat, toujours -> testable en une ligne.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// Lettres (accents compris, grâce à \p{L} et au flag u), chiffres, - et _
const PSEUDO_REGEX = /^[\p{L}\p{N}_-]{3,20}$/u

// Les valeurs viennent de req.body : on ne sait PAS si ce sont des chaînes.
// D'où "unknown" et les "type guards" (value is string) : après un test true, TypeScript sait que la valeur est une string.

export function isValidEmail(value: unknown): value is string {
    return typeof value === 'string'
        && value.trim().length <= 254          // longueur max d'un email (RFC)
        && EMAIL_REGEX.test(value.trim())
}

export function isValidPseudo(value: unknown): value is string {
    return typeof value === 'string' && PSEUDO_REGEX.test(value)
}

export function isValidPassword(value: unknown): value is string {
    return typeof value === 'string'
        && value.length >= 8
        && Buffer.byteLength(value, 'utf8') <= 72   // limite de bcrypt (voir doc officiel)
        && /\p{L}/u.test(value)                      
        && /\d/.test(value)                          
}

// "  Jaina@Kirin-Tor.ORG " et "jaina@kirin-tor.org" sont le même compte
export function normalizeEmail(email: string): string {
    return email.trim().toLowerCase()
}

export interface RegistrationData {
    email: string
    pseudo: string
    password: string
}

export type RegistrationResult =
    | { valid: true; data: RegistrationData }
    | { valid: false; errors: string[] }

export function validateRegistration(input: { email: unknown; pseudo: unknown; password: unknown }): RegistrationResult {
    const { email, pseudo, password } = input

    if (isValidEmail(email) && isValidPseudo(pseudo) && isValidPassword(password)) {
        return { valid: true, data: { email: normalizeEmail(email), pseudo, password } }
    }

    const errors: string[] = []
    if (!isValidEmail(email)) errors.push('Email invalide.')
    if (!isValidPseudo(pseudo)) errors.push('Pseudo invalide : 3 à 20 caractères, lettres, chiffres, - ou _.')
    if (!isValidPassword(password)) errors.push('Mot de passe invalide : 8 caractères minimum, au moins une lettre et un chiffre.')
    return { valid: false, errors }
}