import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm'
import { Guild } from './Guild.js'

// Le "jeu de règles" du serveur (ex. Forever, Retail...)
@Entity()
export class RuleSet {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text', { unique: true })
    name!: string

    // Côté inverse de FONDER_DANS (optionnel, aucune colonne en base)
    @OneToMany(() => Guild, (guild) => guild.ruleSet)
    guilds?: Guild[]
}