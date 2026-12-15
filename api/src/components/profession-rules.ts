// Composant métier : règles PURES sur les métiers d'un personnage.

export const MIN_SKILL_LEVEL = 1
export const MAX_SKILL_LEVEL = 300          // même plafond que le @Check CHK_skill_level
export const MAX_PRIMARY_PROFESSIONS = 2    // règle de WoW Forever

export function isValidSkillLevel(value: unknown): value is number {
    return Number.isInteger(value)
        && (value as number) >= MIN_SKILL_LEVEL
        && (value as number) <= MAX_SKILL_LEVEL
}

export interface ProfessionLimitInput {
    isPrimary: boolean        // le métier qu'on veut ajouter/mettre à jour est-il principal ?
    alreadyKnown: boolean     // le personnage a-t-il DÉJÀ ce métier ?
    primaryCount: number      // combien de métiers principaux il a actuellement
}

// Peut-on enregistrer ce métier sur ce personnage ?
export function canSetProfession({ isPrimary, alreadyKnown, primaryCount }: ProfessionLimitInput): boolean {
    if (!isPrimary) return true     // les secondaires ne sont pas limités par cette règle
    if (alreadyKnown) return true   // simple mise à jour du niveau : le nombre ne change pas
    return primaryCount < MAX_PRIMARY_PROFESSIONS
}