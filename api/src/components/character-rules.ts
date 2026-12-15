export const MIN_LEVEL = 1
export const MAX_LEVEL = 60 

const NAME_REGEX = /^\p{L}{2,12}$/u

export function isValidCharacterName(value: unknown): value is string {
    return typeof value === 'string' && NAME_REGEX.test(value)
}

// aRtHaS -> Arthas
export function normalizeCharacterName(name: string): string {
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()
}

export function isValidLevel(value: unknown): value is number {
    return Number.isInteger(value) && (value as number) >= MIN_LEVEL && (value as number) <= MAX_LEVEL
}

// entier strictement positif
export function isValidId(value: unknown): value is number {
    return Number.isInteger(value) && (value as number) > 0
}

export interface CharacterCreationData {
    name: string
    level: number
    raceId: number
    wowClassId: number
    ruleSetId: number
}

export type CharacterCreationResult =
    | { valid: true; data: CharacterCreationData }
    | { valid: false; errors: string[] }

export function validateCharacterCreation(input: Record<string, unknown>): CharacterCreationResult {
    const { name, level, raceId, wowClassId, ruleSetId } = input

    if (isValidCharacterName(name) && isValidLevel(level)
        && isValidId(raceId) && isValidId(wowClassId) && isValidId(ruleSetId)) {
        return { valid: true, data: { name: normalizeCharacterName(name), level, raceId, wowClassId, ruleSetId } }
    }

    const errors: string[] = []
    if (!isValidCharacterName(name)) errors.push('Nom invalide : 2 à 12 lettres, sans chiffre ni espace.')
    if (!isValidLevel(level)) errors.push(`Niveau invalide : entier entre ${MIN_LEVEL} et ${MAX_LEVEL}.`)
    if (!isValidId(raceId)) errors.push('Race manquante ou invalide.')
    if (!isValidId(wowClassId)) errors.push('Classe manquante ou invalide.')
    if (!isValidId(ruleSetId)) errors.push('Ruleset manquant ou invalide.')
    return { valid: false, errors }
}


export interface CharacterUpdateData {
    name?: string
    level?: number
}

export type CharacterUpdateResult =
    | { valid: true; data: CharacterUpdateData }
    | { valid: false; errors: string[] }

export function validateCharacterUpdate(input: Record<string, unknown>): CharacterUpdateResult {
    const { name, level } = input
    const errors: string[] = []
    const data: CharacterUpdateData = {}

    if (name === undefined && level === undefined) {
        return { valid: false, errors: ['Rien à modifier : envoie name et/ou level.'] }
    }

    if (name !== undefined) {
        if (isValidCharacterName(name)) data.name = normalizeCharacterName(name)
        else errors.push('Nom invalide : 2 à 12 lettres, sans chiffre ni espace.')
    }
    if (level !== undefined) {
        if (isValidLevel(level)) data.level = level
        else errors.push(`Niveau invalide : entier entre ${MIN_LEVEL} et ${MAX_LEVEL}.`)
    }
    return errors.length > 0 ? { valid: false, errors } : { valid: true, data }
}