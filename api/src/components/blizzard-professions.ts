export type LocalProfessionType = 'principal' | 'secondaire'

export interface BlizzardTier {
    skill_points: number
}

export interface BlizzardCharacterProfession {
    profession: { id: number; name: string | null }
    skill_points?: number
    tiers?: BlizzardTier[]
}

export interface BlizzardCharacterProfessions {
    primaries?: BlizzardCharacterProfession[]
    secondaries?: BlizzardCharacterProfession[]
}

export interface ImportedProfession {
    professionId: number
    skillLevel: number
}

export interface ProfessionConversion {
    professions: ImportedProfession[]
    unlinked: string[]
    withoutLevel: string[]
}

export function skillLevelOf(entry: BlizzardCharacterProfession): number | null {
    if (entry.skill_points !== undefined) return entry.skill_points
    const tierLevels = (entry.tiers ?? []).map((tier) => tier.skill_points)
    return tierLevels.length > 0 ? Math.max(...tierLevels) : null
}

export function convertBlizzardProfessions(
    response: BlizzardCharacterProfessions,
    idMap: Map<number, number>,
): ProfessionConversion {
    const result: ProfessionConversion = { professions: [], unlinked: [], withoutLevel: [] }
    const entries = [...(response.primaries ?? []), ...(response.secondaries ?? [])]

    for (const entry of entries) {
        const label = entry.profession.name ?? `#${entry.profession.id}`
        const professionId = idMap.get(entry.profession.id)
        if (professionId === undefined) {
            result.unlinked.push(label)
            continue
        }
        const skillLevel = skillLevelOf(entry)
        if (skillLevel === null) {
            result.withoutLevel.push(label)
            continue
        }
        result.professions.push({ professionId, skillLevel })
    }
    return result
}

export function blizzardProfessionType(type: string): LocalProfessionType | null {
    if (type === 'PRIMARY') return 'principal'
    if (type === 'SECONDARY') return 'secondaire'
    return null
}