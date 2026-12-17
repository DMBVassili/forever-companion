import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, Check, Unique } from 'typeorm'
import { User } from './User.js'
import { Race } from './Race.js'
import { WowClass } from './WowClass.js'
import { RuleSet } from './RuleSet.js'
import { Guild } from './Guild.js'
import { CharacterProfession } from './CharacterProfession.js'

export enum GuildRole {
    MAITRE = 'maitre',
    OFFICIER = 'officier',
    MEMBRE = 'membre',
}

@Entity('game_character')
@Check('CHK_level', '"level" BETWEEN 1 AND 60')
@Unique('UQ_character_user_blizzard', ['user', 'blizzardId'])
export class Character {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text')
    name!: string

    @Column('integer')
    level!: number

    @Column('integer', { name: 'blizzard_id', nullable: true })
    blizzardId!: number | null

    @ManyToOne(() => User, (user) => user.characters, { nullable: false, onDelete: 'CASCADE' })
    user!: User

    @ManyToOne(() => Race, { nullable: false, onDelete: 'RESTRICT' })
    race!: Race

    @ManyToOne(() => WowClass, { nullable: false, onDelete: 'RESTRICT' })
    wowClass!: WowClass

    @ManyToOne(() => RuleSet, { nullable: false, onDelete: 'RESTRICT' })
    ruleSet!: RuleSet

    @ManyToOne(() => Guild, { nullable: true, onDelete: 'SET NULL' })
    guild!: Guild | null

    @Column({ type: 'enum', enum: GuildRole, enumName: 'guild_role', nullable: true })
    role!: GuildRole | null

    @OneToMany(() => CharacterProfession, (cp) => cp.character)
    professions?: CharacterProfession[]
}