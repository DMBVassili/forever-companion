import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, Check } from 'typeorm'
import { User } from './User.js'
import { Race } from './Race.js'
import { WowClass } from './WowClass.js'
import { RuleSet } from './RuleSet.js'
import { Guild } from './Guild.js'
import { CharacterProfession } from './CharacterProfession.js'

// Rôle dans la guilde (attribut de l'association APPARTENIR).
// Valeurs sans accent : plus simples à taper en SQL, dans les URLs et le JSON.
export enum GuildRole {
    MAITRE = 'maitre',
    OFFICIER = 'officier',
    MEMBRE = 'membre',
}

// Table "game_character" : "character" est un mot-clé SQL
@Entity('game_character')
@Check('CHK_level', '"level" BETWEEN 1 AND 60')
export class Character {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text')
    name!: string

    @Column('integer')
    level!: number

    // POSSEDER (1,1) : compte supprimé -> ses personnages aussi
    @ManyToOne(() => User, (user) => user.characters, { nullable: false, onDelete: 'CASCADE' })
    user!: User

    // APPARTENIR_RACE, JOUER_CLASSE, JOUER_SUR (1,1) : données de référence.
    // RESTRICT : impossible de supprimer une race/classe/rule set encore utilisée.
    @ManyToOne(() => Race, { nullable: false, onDelete: 'RESTRICT' })
    race!: Race

    @ManyToOne(() => WowClass, { nullable: false, onDelete: 'RESTRICT' })
    wowClass!: WowClass

    @ManyToOne(() => RuleSet, { nullable: false, onDelete: 'RESTRICT' })
    ruleSet!: RuleSet

    // APPARTENIR (0,1) : facultatif.
    // Guilde dissoute -> le personnage existe toujours, il redevient sans guilde.
    @ManyToOne(() => Guild, { nullable: true, onDelete: 'SET NULL' })
    guild!: Guild | null

    // Vide quand le personnage n'a pas de guilde
    @Column({ type: 'enum', enum: GuildRole, enumName: 'guild_role', nullable: true })
    role!: GuildRole | null

    // Côté inverse de EXERCER : "les métiers de ce personnage" (aucune colonne)
    @OneToMany(() => CharacterProfession, (cp) => cp.character)
    professions?: CharacterProfession[]
}