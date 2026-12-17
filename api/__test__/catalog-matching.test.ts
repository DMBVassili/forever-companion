import { describe, expect, it } from 'vitest'
import { matchByName, normalizeName } from '../src/components/catalog-matching.js'

describe('normalizeName', () => {
    it.each([
        ['Elfe de la Nuit', 'elfe de la nuit'],
        ['  Prêtre ', 'pretre'],
        ['Mort-vivant', 'mort vivant'],
        ["Éolide de l'Ordre suprême", 'eolide de l ordre supreme'],
    ])('%s -> %s', (input, expected) => {
        expect(normalizeName(input)).toBe(expected)
    })
})

describe('matchByName', () => {
    it('relie malgré les majuscules et les accents', () => {
        const report = matchByName(
            [{ id: 1, name: 'Elfe de la nuit' }, { id: 2, name: 'Pretre' }],
            [{ id: 4, name: 'Elfe de la Nuit' }, { id: 5, name: 'Prêtre' }],
        )
        expect(report.matched.map((m) => [m.localId, m.blizzardId])).toEqual([[1, 4], [2, 5]])
        expect(report.onlyLocal).toEqual([])
        expect(report.onlyRemote).toEqual([])
    })

    it('signale les lignes présentes d\'un seul côté', () => {
        const report = matchByName(
            [{ id: 1, name: 'Humain' }, { id: 2, name: 'Roleplay PVP' }],
            [{ id: 1, name: 'Humain' }, { id: 9, name: 'Pandaren' }],
        )
        expect(report.onlyLocal.map((e) => e.name)).toEqual(['Roleplay PVP'])
        expect(report.onlyRemote.map((e) => e.name)).toEqual(['Pandaren'])
    })

    it('ne relie pas un nom présent deux fois chez Blizzard', () => {
        const report = matchByName(
            [{ id: 1, name: 'Éolide' }],
            [{ id: 70, name: 'Éolide' }, { id: 71, name: 'Éolide' }],
        )
        expect(report.matched).toEqual([])
        expect(report.ambiguous[0]?.candidates.map((c) => c.id)).toEqual([70, 71])
    })

    it('applique les correspondances manuelles en priorité', () => {
        const report = matchByName(
            [{ id: 1, name: "Éolide de l'Ordre suprême" }, { id: 2, name: 'Éolide sculpte-vents' }],
            [{ id: 70, name: 'Éolide' }, { id: 71, name: 'Éolide' }],
            { "Éolide de l'Ordre suprême": 71, 'Éolide sculpte-vents': 70 },
        )
        expect(report.matched.map((m) => [m.localId, m.blizzardId, m.manual])).toEqual([[1, 71, true], [2, 70, true]])
        expect(report.onlyRemote).toEqual([])
    })

    it('ignore les noms null de Blizzard', () => {
        const report = matchByName([{ id: 1, name: 'Humain' }], [{ id: 1, name: null }])
        expect(report.onlyLocal).toHaveLength(1)
        expect(report.onlyRemote).toHaveLength(1)
    })

    it('donne le même résultat à chaque exécution', () => {
        const local = [{ id: 1, name: 'Nain' }]
        const remote = [{ id: 3, name: 'Nain' }]
        expect(matchByName(local, remote)).toEqual(matchByName(local, remote))
    })
})