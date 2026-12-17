import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm'
import { Guild } from './Guild.js'

@Entity()
export class RuleSet {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text', { unique: true })
    name!: string

    @Column('integer', { name: 'blizzard_id', nullable: true, unique: true })
    blizzardId!: number | null

    @OneToMany(() => Guild, (guild) => guild.ruleSet)
    guilds?: Guild[]
}