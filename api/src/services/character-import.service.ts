import { In, Not } from 'typeorm'
import { AppDataSource } from '../data-source.js'
import { Character } from '../entities/Character.js'
import { CharacterProfession } from '../entities/CharacterProfession.js'
import { Profession, ProfessionType } from '../entities/Profession.js'
import { Race } from '../entities/Race.js'
import { WowClass } from '../entities/WowClass.js'
import { RuleSet } from '../entities/RuleSet.js'
import { blizzard } from './blizzard.client.js'
import { CharacterService } from './character.service.js'
import { validateCharacterCreation } from '../components/character-rules.js'
import { convertBlizzardIds, toIdMap, type BlizzardIdMaps } from '../components/blizzard-ids.js'
import {
    convertBlizzardProfessions,
    type BlizzardCharacterProfessions,
    type ImportedProfession,
} from '../components/blizzard-professions.js'
import { isValidSkillLevel, MAX_PRIMARY_PROFESSIONS, MAX_SKILL_LEVEL, MIN_SKILL_LEVEL } from '../components/profession-rules.js'
import { BadRequestError, HttpError, NotFoundError, ValidationError } from '../middlewares/errors.js'

interface ProfessionLookups {
    idMap: Map<number, number>
    types: Map<number, ProfessionType>
}

function isNamePart(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 32
}

function isApiNotFound(error: unknown): boolean {
    return error instanceof Error && 'statusCode' in error && error.statusCode === 404
}

export class CharacterImportService {

    private characterService = new CharacterService()
    private races = AppDataSource.getRepository(Race)
    private classes = AppDataSource.getRepository(WowClass)
    private ruleSets = AppDataSource.getRepository(RuleSet)
    private professions = AppDataSource.getRepository(Profession)
    private links = AppDataSource.getRepository(CharacterProfession)

    importFromBlizzard = async (userId: number, name: unknown, surname: unknown) => {
        if (!isNamePart(name) || !isNamePart(surname)) {
            throw new BadRequestError('Nom et nom de famille requis.')
        }
        const cleanName = name.trim()
        const cleanSurname = surname.trim()

        const [profile, blizzardProfessions] = await Promise.all([
            this.fromBlizzard(() => blizzard.wowForever.characterProfile(cleanName, cleanSurname)),
            this.fromBlizzard(() => blizzard.wowForever.characterProfessions(cleanName, cleanSurname)),
        ])

        const conversion = convertBlizzardIds(
            { raceId: profile.race.id, classId: profile.character_class.id, rulesetId: profile.ruleset.id },
            await this.loadIdMaps(),
        )
        if (!conversion.valid) {
            throw new HttpError(500, `Catalogue non synchronisé (${conversion.missing.join(', ')}) : lance npm run sync:catalog.`)
        }

        const result = validateCharacterCreation({ name: profile.name, level: profile.level, ...conversion.data })
        if (!result.valid) throw new ValidationError(result.errors.join(' '))
        const data = result.data

        await this.characterService.assertAllowedCombination(data.raceId, data.wowClassId)

        const professions = this.validateProfessions(blizzardProfessions, await this.loadProfessionLookups())

        const { characterId, created } = await AppDataSource.transaction(async (manager) => {
            const characters = manager.getRepository(Character)
            const links = manager.getRepository(CharacterProfession)

            const existing = await characters.findOne({
                where: { user: { id: userId }, blizzardId: profile.id },
            })

            const saved = await characters.save({
                ...(existing ? { id: existing.id } : {}),
                name: data.name,
                level: data.level,
                blizzardId: profile.id,
                user: { id: userId },
                race: { id: data.raceId },
                wowClass: { id: data.wowClassId },
                ruleSet: { id: data.ruleSetId },
            })

            const keptIds = professions.map((profession) => profession.professionId)
            await links.delete(
                keptIds.length > 0
                    ? { characterId: saved.id, professionId: Not(In(keptIds)) }
                    : { characterId: saved.id },
            )
            if (professions.length > 0) {
                await links.upsert(
                    professions.map((profession) => ({ characterId: saved.id, ...profession })),
                    ['characterId', 'professionId'],
                )
            }

            return { characterId: saved.id, created: existing === null }
        })

        const character = await this.characterService.findOwned(userId, characterId)
        const characterProfessions = await this.links.find({
            where: { characterId },
            relations: { profession: true },
            order: { profession: { type: 'ASC', name: 'ASC' } },
        })

        return { created, character: { ...character, professions: characterProfessions } }
    }

    private validateProfessions = (response: BlizzardCharacterProfessions, lookups: ProfessionLookups): ImportedProfession[] => {
        const conversion = convertBlizzardProfessions(response, lookups.idMap)

        if (conversion.unlinked.length > 0) {
            throw new HttpError(500, `Métiers non reliés au catalogue (${conversion.unlinked.join(', ')}) : lance npm run sync:catalog.`)
        }
        if (conversion.withoutLevel.length > 0) {
            throw new HttpError(502, `Blizzard n'a pas renvoyé le niveau de : ${conversion.withoutLevel.join(', ')}.`)
        }

        const outOfRange = conversion.professions.filter(({ skillLevel }) => !isValidSkillLevel(skillLevel))
        if (outOfRange.length > 0) {
            throw new ValidationError(`Niveau de métier hors bornes (${MIN_SKILL_LEVEL} à ${MAX_SKILL_LEVEL}) : vérifie le plafond de WoW Forever.`)
        }

        const primaryCount = conversion.professions
            .filter(({ professionId }) => lookups.types.get(professionId) === ProfessionType.PRINCIPAL)
            .length
        if (primaryCount > MAX_PRIMARY_PROFESSIONS) {
            throw new ValidationError(`Un personnage ne peut avoir que ${MAX_PRIMARY_PROFESSIONS} métiers principaux.`)
        }

        return conversion.professions
    }

    private fromBlizzard = async <T>(call: () => Promise<T>): Promise<T> => {
        try {
            return await call()
        } catch (error) {
            if (isApiNotFound(error)) {
                throw new NotFoundError('Personnage introuvable chez Blizzard. Il doit être au moins niveau 10 et s\'être déconnecté au moins une fois.')
            }
            throw error
        }
    }

    private loadIdMaps = async (): Promise<BlizzardIdMaps> => {
        const [races, classes, ruleSets] = await Promise.all([
            this.races.find(),
            this.classes.find(),
            this.ruleSets.find(),
        ])
        return { races: toIdMap(races), classes: toIdMap(classes), ruleSets: toIdMap(ruleSets) }
    }

    private loadProfessionLookups = async (): Promise<ProfessionLookups> => {
        const rows = await this.professions.find()
        return {
            idMap: toIdMap(rows),
            types: new Map(rows.map((row) => [row.id, row.type])),
        }
    }
}