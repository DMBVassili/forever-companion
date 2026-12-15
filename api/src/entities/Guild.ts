import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm'
import { RuleSet } from './RuleSet.js'
import { Faction } from './Faction.js'

@Entity()
export class Guild {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text')
    name!: string

    // FONDER_DANS : GUILD (1,1) --- (0,N) RULE_SET
    // 1,1 -> clé étrangère ici, obligatoire
    @ManyToOne(() => RuleSet, (ruleSet) => ruleSet.guilds, { nullable: false, onDelete: 'RESTRICT' })
    ruleSet!: RuleSet

    // ALLEGEANCE : GUILD (1,1) --- (0,N) FACTION
    @ManyToOne(() => Faction, { nullable: false, onDelete: 'RESTRICT' })
    faction!: Faction

    // Remplie automatiquement par Postgres à l'INSERT (DEFAULT now()).
    // name: 'created_at' -> nom de colonne du MLD ; createdAt reste le nom côté TS.
    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt!: Date
}