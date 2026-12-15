import { AppDataSource } from '../data-source.js'
import { CharacterProfession } from '../entities/CharacterProfession.js'
import { Profession, ProfessionType } from '../entities/Profession.js'
import { CharacterService } from './character.service.js'
import { isValidId } from '../components/character-rules.js'
import { isValidSkillLevel, canSetProfession, MAX_PRIMARY_PROFESSIONS, MIN_SKILL_LEVEL, MAX_SKILL_LEVEL } from '../components/profession-rules.js'
import { NotFoundError, ValidationError } from '../middlewares/errors.js'

export class CharacterProfessionService {

    // Composition : la règle de propriété vient de CharacterService
    private characterService = new CharacterService()
    private links = AppDataSource.getRepository(CharacterProfession)
    private professions = AppDataSource.getRepository(Profession)

    list = async (userId: number, characterId: unknown) => {
        const character = await this.characterService.findOwned(userId, characterId)
        return this.links.find({
            where: { characterId: character.id },
            relations: { profession: true },
            // principal avant secondaire (ordre de déclaration de l'enum), puis alphabétique
            order: { profession: { type: 'ASC', name: 'ASC' } },
        })
    }

    upsert = async (userId: number, characterId: unknown, professionIdParam: unknown, input: Record<string, unknown>) => {
        // 1. Propriété EN PREMIER (même logique anti-énumération qu'à l'étape 17)
        const character = await this.characterService.findOwned(userId, characterId)

        // 2. Le métier existe ? (il est dans l'URL -> 404 s'il est inconnu)
        const professionId = Number(professionIdParam)
        const profession = isValidId(professionId)
            ? await this.professions.findOneBy({ id: professionId })
            : null
        if (!profession) throw new NotFoundError('Métier introuvable')

        // 3. Niveau valide ?
        const { skillLevel } = input
        if (!isValidSkillLevel(skillLevel)) {
            throw new ValidationError(`skillLevel invalide : entier entre ${MIN_SKILL_LEVEL} et ${MAX_SKILL_LEVEL}.`)
        }

        // 4. Règle des 2 métiers principaux
        const known = await this.links.find({
            where: { characterId: character.id },
            relations: { profession: true },
        })
        const alreadyKnown = known.some((link) => link.professionId === professionId)
        const primaryCount = known.filter((link) => link.profession.type === ProfessionType.PRINCIPAL).length

        const allowed = canSetProfession({
            isPrimary: profession.type === ProfessionType.PRINCIPAL,
            alreadyKnown,
            primaryCount,
        })
        if (!allowed) {
            throw new ValidationError(`Un personnage ne peut avoir que ${MAX_PRIMARY_PROFESSIONS} métiers principaux.`)
        }

        // 5. Ajout OU mise à jour en UNE requête SQL atomique :
        // INSERT ... ON CONFLICT ("characterId", "professionId") DO UPDATE SET skill_level = ...
        await this.links.upsert(
            { characterId: character.id, professionId, skillLevel },
            ['characterId', 'professionId'],
        )

        // created : permet au contrôleur de choisir entre 201 (créé) et 200 (mis à jour)
        return {
            created: !alreadyKnown,
            link: { characterId: character.id, professionId, skillLevel, profession },
        }
    }

    remove = async (userId: number, characterId: unknown, professionIdParam: unknown) => {
        const character = await this.characterService.findOwned(userId, characterId)

        const professionId = Number(professionIdParam)
        if (!isValidId(professionId)) throw new NotFoundError('Ce personnage n\'a pas ce métier')

        // Un seul DELETE : affected dit combien de lignes ont été supprimées
        const result = await this.links.delete({ characterId: character.id, professionId })
        if (result.affected === 0) throw new NotFoundError('Ce personnage n\'a pas ce métier')
    }
}