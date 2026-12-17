export interface BlizzardRefs {
    raceId: number
    classId: number
    rulesetId: number
}

export interface BlizzardIdMaps {
    races: Map<number, number>
    classes: Map<number, number>
    ruleSets: Map<number, number>
}

export interface LocalCatalogIds {
    raceId: number
    wowClassId: number
    ruleSetId: number
}

export type BlizzardIdConversion =
    | { valid: true; data: LocalCatalogIds }
    | { valid: false; missing: string[] }

export function toIdMap(rows: { id: number; blizzardId: number | null }[]): Map<number, number> {
    const map = new Map<number, number>()
    for (const row of rows) {
        if (row.blizzardId !== null) map.set(row.blizzardId, row.id)
    }
    return map
}

export function convertBlizzardIds(refs: BlizzardRefs, maps: BlizzardIdMaps): BlizzardIdConversion {
    const raceId = maps.races.get(refs.raceId)
    const wowClassId = maps.classes.get(refs.classId)
    const ruleSetId = maps.ruleSets.get(refs.rulesetId)

    if (raceId !== undefined && wowClassId !== undefined && ruleSetId !== undefined) {
        return { valid: true, data: { raceId, wowClassId, ruleSetId } }
    }

    const missing: string[] = []
    if (raceId === undefined) missing.push(`race Blizzard #${refs.raceId}`)
    if (wowClassId === undefined) missing.push(`classe Blizzard #${refs.classId}`)
    if (ruleSetId === undefined) missing.push(`ruleset Blizzard #${refs.rulesetId}`)
    return { valid: false, missing }
}