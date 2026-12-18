import 'reflect-metadata'
import 'dotenv/config'
import { AppDataSource } from '../data-source.js'
import { blizzard } from '../services/blizzard.client.js'
import { matchByName, type LocalEntry, type MatchReport, type RemoteEntry } from '../components/catalog-matching.js'
import { blizzardProfessionType, type LocalProfessionType } from '../components/blizzard-professions.js'

const MANUAL_IDS = {
    race: {} as Record<string, number>,
    wow_class: {} as Record<string, number>,
    rule_set: {
        'PVP': 1,
        'Roleplay': 3,
        'Roleplay PVP': 15,
    } as Record<string, number>,
    profession: {} as Record<string, number>,
}

type CatalogTable = keyof typeof MANUAL_IDS

interface LocalRow extends LocalEntry {
    blizzard_id: number | null
}

interface RemoteCatalog {
    entries: Record<CatalogTable, RemoteEntry[]>
    professionTypes: Map<number, LocalProfessionType | null>
}

async function fetchRemote(): Promise<RemoteCatalog> {
    const [races, classes, rulesetIndex, professionIndex] = await Promise.all([
        blizzard.wowForever.playableRaces(),
        blizzard.wowForever.playableClasses(),
        blizzard.wowForever.rulesets(),
        blizzard.wowForever.professions(),
    ])
    const [rulesets, professions] = await Promise.all([
        Promise.all(rulesetIndex.rulesets.map(({ id }) => blizzard.wowForever.ruleset(id))),
        Promise.all(professionIndex.professions.map(({ id }) => blizzard.wowForever.profession(id))),
    ])

    return {
        entries: {
            race: races.races.map(({ id, name }) => ({ id, name })),
            wow_class: classes.classes.map(({ id, name }) => ({ id, name })),
            rule_set: rulesets.map(({ id, name }) => ({ id, name })),
            profession: professions.map(({ id, name }) => ({ id, name })),
        },
        professionTypes: new Map(professions.map((profession) => [profession.id, blizzardProfessionType(profession.type.type)])),
    }
}

function countChanges(rows: LocalRow[], report: MatchReport): number {
    const target = new Map(report.matched.map((match) => [match.localId, match.blizzardId]))
    return rows.filter((row) => (target.get(row.id) ?? null) !== row.blizzard_id).length
}

async function syncTable(table: CatalogTable, remote: RemoteEntry[]): Promise<MatchReport> {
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
    return report
}

async function checkProfessionTypes(report: MatchReport, remoteTypes: Map<number, LocalProfessionType | null>): Promise<void> {
    const rows: { id: number; type: LocalProfessionType }[] = await AppDataSource.query(`SELECT id, type::text AS type FROM profession`)
    const localTypes = new Map(rows.map((row) => [row.id, row.type]))

    const differences = report.matched.filter((match) => remoteTypes.get(match.blizzardId) !== localTypes.get(match.localId))
    if (differences.length === 0) {
        console.log('Types de métier : tous identiques à Blizzard.')
        return
    }
    console.log('Différences de type :')
    for (const match of differences) {
        console.log(`  - ${match.localName} : ${localTypes.get(match.localId)} chez toi, ${remoteTypes.get(match.blizzardId) ?? 'inconnu'} chez Blizzard`)
    }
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
        await syncTable('race', remote.entries.race)
        await syncTable('wow_class', remote.entries.wow_class)
        await syncTable('rule_set', remote.entries.rule_set)
        const professionReport = await syncTable('profession', remote.entries.profession)
        await checkProfessionTypes(professionReport, remote.professionTypes)
    } finally {
        await AppDataSource.destroy()
    }
}

main().catch((error: unknown) => {
    console.error('Synchronisation échouée :', error)
    process.exitCode = 1
})