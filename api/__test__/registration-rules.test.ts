import { describe, expect, it } from 'vitest'
import {
    isValidEmail, isValidPassword, isValidPseudo,
    normalizeEmail, validateRegistration,
} from '../src/components/registration-rules.js'

describe('isValidEmail', () => {
    // it.each : un même test, joué pour chaque valeur du tableau
    it.each(['thrall@horde.com', '  Jaina@Kirin-Tor.org  '])('accepte %s', (email) => {
        expect(isValidEmail(email)).toBe(true)
    })

    it.each(['', 'pas-un-email', 'a@b', 'a b@c.fr', 42, undefined, null])('refuse %s', (email) => {
        expect(isValidEmail(email)).toBe(false)
    })
})

describe('normalizeEmail', () => {
    it('enlève les espaces et passe en minuscules', () => {
        expect(normalizeEmail('  Jaina@Kirin-Tor.ORG ')).toBe('jaina@kirin-tor.org')
    })
})

describe('isValidPseudo', () => {
    it.each(['Thrall', 'Grom_Hurlenfer', 'Éolide-42'])('accepte %s', (pseudo) => {
        expect(isValidPseudo(pseudo)).toBe(true)
    })

    it.each(['ab', 'a'.repeat(21), 'avec espace', 'pseudo!', 123])('refuse %s', (pseudo) => {
        expect(isValidPseudo(pseudo)).toBe(false)
    })
})

describe('isValidPassword', () => {
    it.each(['azerty123', "Lok'tar0gar"])('accepte %s', (password) => {
        expect(isValidPassword(password)).toBe(true)
    })

    it.each([
        ['trop court', 'court1'],
        ['sans chiffre', 'abcdefgh'],
        ['sans lettre', '12345678'],
        ['plus de 72 caractères', 'a1'.repeat(37)],
        ['plus de 72 octets (accents)', 'é'.repeat(36) + '1'],  // 37 caractères mais 73 octets
        ['pas une chaîne', 12345678],
    ])('refuse un mot de passe %s', (_cas, password) => {
        expect(isValidPassword(password)).toBe(false)
    })
})

describe('validateRegistration', () => {
    it('renvoie les données nettoyées si tout est valide', () => {
        const result = validateRegistration({ email: ' Thrall@Horde.com ', pseudo: 'Thrall', password: 'azerty123' })
        expect(result).toEqual({
            valid: true,
            data: { email: 'thrall@horde.com', pseudo: 'Thrall', password: 'azerty123' },
        })
    })

    it('renvoie toutes les erreurs à la fois', () => {
        const result = validateRegistration({ email: 'x', pseudo: 'a', password: '1' })
        expect(result.valid).toBe(false)
        if (!result.valid) expect(result.errors).toHaveLength(3)
    })
})