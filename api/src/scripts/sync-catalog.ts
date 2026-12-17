import 'reflect-metadata'
import 'dotenv/config'
import { AppDataSource } from '../data-source.js'
import { blizzard } from '../services/blizzard.client.js'
import { matchByName, type LocalEntry, type MatchReport, type RemoteEntry } from '../components/catalog-matching.js'

const MANUAL_IDS = {
    race: {} as Record<string, number>,
    wow_class: {} as Record<string, number>,
    rule_set: {
        'PVP': 1,
        'Roleplay': 3,
        'Roleplay PVP': 15,
    } as Record<string, number>,
}

type CatalogTable = keyof typeof MANUAL_IDS

interface LocalRow extends LocalEntry {
    blizzard_id: number | null
}

async function fetchRemote(): Promise<Record<CatalogTable, RemoteEntry[]>> {
    const [races, classes, rulesetIndex] = await Promise.all([
        blizzard.wowForever.playableRaces(),
        blizzard.wowForever.playableClasses(),
        blizzard.wowForever.rulesets(),
    ])
    const rulesets = await Promise.all(
        rulesetIndex.rulesets.map(({ id }) => blizzard.wowForever.ruleset(id)),
    )

    return {
        race: races.races.map(({ id, name }) => ({ id, name })),
        wow_class: classes.classes.map(({ id, name }) => ({ id, name })),
        rule_set: rulesets.map(({ id, name }) => ({ id, name })),
    }
}

function countChanges(rows: LocalRow[], report: MatchReport): number {
    const target = new Map(report.matched.map((match) => [match.localId, match.blizzardId]))
    return rows.filter((row) => (target.get(row.id) ?? null) !== row.blizzard_id).length
}

async function syncTable(table: CatalogTable, remote: RemoteEntry[]): Promise<void> {
    const rows: LocalRow[] = await AppDataSource.query(`SELECT id, name, blizzard_id FROM ${table} ORDER BY id`)
    const report = matchByName(rows, remote, MANUAL_IDS[table])
    const changes = countChanges(rows, report)

    if (changes > 0) {
        await AppDataSource.transaction(async (manager) => {
            await manager.query(`UPDATE ${table} SET blizzard_id = NULL`)
            for (const match of report.matched) {
                await manager.query(`UPDATE ${table} SET blizzard_id = $1 WHERE id = $2`, [match.blizzardId, match.localId])
            }
        })
    }

    printReport(table, report, changes)
}

function printReport(table: CatalogTable, report: MatchReport, changes: number): void {
    const manual = report.matched.filter((match) => match.manual).length

    console.log(`\n=== ${table} ===`)
    console.log(`Reliées : ${report.matched.length} (dont ${manual} manuelles) | Modifications : ${changes}`)

    if (report.matched.length > 0) {
        console.table(report.matched.map(({ localId, localName, blizzardId, blizzardName, manual }) => ({
            local: `#${localId} ${localName}`,
            blizzard: `#${blizzardId} ${blizzardName ?? '(sans nom)'}`,
            manuel: manual ? 'oui' : '',
        })))
    }
    if (report.ambiguous.length > 0) {
        console.log('Ambiguës (même nom plusieurs fois chez Blizzard) :')
        for (const { localName, candidates } of report.ambiguous) {
            console.log(`  - ${localName} -> ${candidates.map((c) => `#${c.id} "${c.name}"`).join(', ')}`)
        }
    }
    if (report.onlyLocal.length > 0) {
        console.log('Chez toi seulement :')
        for (const { id, name } of report.onlyLocal) console.log(`  - #${id} ${name}`)
    }
    if (report.onlyRemote.length > 0) {
        console.log('Chez Blizzard seulement :')
        for (const { id, name } of report.onlyRemote) console.log(`  - #${id} "${name ?? '(sans nom)'}"`)
    }
}

async function main(): Promise<void> {
    await AppDataSource.initialize()
    try {
        const remote = await fetchRemote()
        await syncTable('race', remote.race)
        await syncTable('wow_class', remote.wow_class)
        await syncTable('rule_set', remote.rule_set)
    } finally {
        await AppDataSource.destroy()
    }
}

main().catch((error: unknown) => {
    console.error('Synchronisation échouée :', error)
    process.exitCode = 1
})