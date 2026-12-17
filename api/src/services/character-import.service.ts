import { AppDataSource } from '../data-source.js'
import { Character } from '../entities/Character.js'
import { Race } from '../entities/Race.js'
import { WowClass } from '../entities/WowClass.js'
import { RuleSet } from '../entities/RuleSet.js'
import { blizzard } from './blizzard.client.js'
import { CharacterService } from './character.service.js'
import { validateCharacterCreation } from '../components/character-rules.js'
import { convertBlizzardIds, toIdMap, type BlizzardIdMaps } from '../components/blizzard-ids.js'
import { BadRequestError, HttpError, NotFoundError, ValidationError } from '../middlewares/errors.js'

function isNamePart(value: unknown): value is string {
    return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= 32
}

function isApiNotFound(error: unknown): boolean {
    return error instanceof Error && 'statusCode' in error && error.statusCode === 404
}

export class CharacterImportService {

    private characterService = new CharacterService()
    private characters = AppDataSource.getRepository(Character)
    private races = AppDataSource.getRepository(Race)
    private classes = AppDataSource.getRepository(WowClass)
    private ruleSets = AppDataSource.getRepository(RuleSet)

    importFromBlizzard = async (userId: number, name: unknown, surname: unknown) => {
        if (!isNamePart(name) || !isNamePart(surname)) {
            throw new BadRequestError('Nom et nom de famille requis.')
        }

        const profile = await this.fetchProfile(name.trim(), surname.trim())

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

        const existing = await this.characters.findOne({
            where: { user: { id: userId }, blizzardId: profile.id },
        })

        const saved = await this.characters.save({
            ...(existing ? { id: existing.id } : {}),
            name: data.name,
            level: data.level,
            blizzardId: profile.id,
            user: { id: userId },
            race: { id: data.raceId },
            wowClass: { id: data.wowClassId },
            ruleSet: { id: data.ruleSetId },
        })

        return {
            created: existing === null,
            character: await this.characterService.findOwned(userId, saved.id),
        }
    }

    private fetchProfile = async (name: string, surname: string) => {
        try {
            return await blizzard.wowForever.characterProfile(name, surname)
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
}