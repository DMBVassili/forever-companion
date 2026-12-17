import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, ManyToMany, JoinTable } from 'typeorm'
import { Faction } from './Faction.js'
import { WowClass } from './WowClass.js'

@Entity()
export class Race {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text', { unique: true })
    name!: string

    @Column('integer', { name: 'blizzard_id', nullable: true, unique: true })
    blizzardId!: number | null

    @ManyToOne(() => Faction, (faction) => faction.races, { nullable: false, onDelete: 'RESTRICT' })
    faction!: Faction

    @ManyToMany(() => WowClass, (wowClass) => wowClass.races)
    @JoinTable({
        name: 'race_class',
        joinColumn: { name: 'raceId' },
        inverseJoinColumn: { name: 'wowClassId' },
    })
    classes?: WowClass[]
}