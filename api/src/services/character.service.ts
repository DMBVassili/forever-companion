import { AppDataSource } from '../data-source.js'
import { Character } from '../entities/Character.js'
import { Race } from '../entities/Race.js'
import { WowClass } from '../entities/WowClass.js'
import { RuleSet } from '../entities/RuleSet.js'
import { validateCharacterCreation, validateCharacterUpdate, isValidId } from '../components/character-rules.js'
import { NotFoundError, ValidationError } from '../middlewares/errors.js'

const CHARACTER_RELATIONS = { race: { faction: true }, wowClass: true, ruleSet: true } as const

export class CharacterService {

    private characters = AppDataSource.getRepository(Character)
    private races = AppDataSource.getRepository(Race)
    private classes = AppDataSource.getRepository(WowClass)
    private ruleSets = AppDataSource.getRepository(RuleSet)

    findMine = async (userId: number) => {
        return this.characters.find({
            where: { user: { id: userId } },
            relations: CHARACTER_RELATIONS,
            order: { level: 'DESC', name: 'ASC' },
        })
    }

    findOne = async (userId: number, id: unknown) => {
        return this.findOwned(userId, id)
    }

    create = async (userId: number, input: Record<string, unknown>) => {
        const result = validateCharacterCreation(input)
        if (!result.valid) throw new ValidationError(result.errors.join(' '))
        const { name, level, raceId, wowClassId, ruleSetId } = result.data

        const [raceExists, classExists, ruleSetExists] = await Promise.all([
            this.races.existsBy({ id: raceId }),
            this.classes.existsBy({ id: wowClassId }),
            this.ruleSets.existsBy({ id: ruleSetId }),
        ])
        if (!raceExists) throw new ValidationError('Race inconnue.')
        if (!classExists) throw new ValidationError('Classe inconnue.')
        if (!ruleSetExists) throw new ValidationError('Ruleset inconnu.')

        await this.assertAllowedCombination(raceId, wowClassId)

        const saved = await this.characters.save({
            name,
            level,
            user: { id: userId },
            race: { id: raceId },
            wowClass: { id: wowClassId },
            ruleSet: { id: ruleSetId },
        })

        return this.findOwned(userId, saved.id)
    }

    update = async (userId: number, id: unknown, input: Record<string, unknown>) => {
        const character = await this.findOwned(userId, id)

        const result = validateCharacterUpdate(input)
        if (!result.valid) throw new ValidationError(result.errors.join(' '))

        Object.assign(character, result.data)
        await this.characters.save(character)
        return character
    }

    remove = async (userId: number, id: unknown) => {
        const character = await this.findOwned(userId, id)
        await this.characters.remove(character)
    }

    assertAllowedCombination = async (raceId: number, wowClassId: number) => {
        const allowed = await AppDataSource.query(
            `SELECT 1 FROM race_class WHERE "raceId" = $1 AND "wowClassId" = $2`,
            [raceId, wowClassId],
        )
        if (allowed.length === 0) throw new ValidationError('Cette race ne peut pas jouer cette classe.')
    }

    findOwned = async (userId: number, id: unknown) => {
        const characterId = Number(id)
        if (!isValidId(characterId)) throw new NotFoundError('Personnage introuvable')

        const character = await this.characters.findOne({
            where: { id: characterId, user: { id: userId } },
            relations: CHARACTER_RELATIONS,
        })
        if (!character) throw new NotFoundError('Personnage introuvable')
        return character
    }
}