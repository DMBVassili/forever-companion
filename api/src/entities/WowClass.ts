import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm'
import { Race } from './Race.js'

@Entity('wow_class')
export class WowClass {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text', { unique: true })
    name!: string

    @Column('integer', { name: 'blizzard_id', nullable: true, unique: true })
    blizzardId!: number | null

    @ManyToMany(() => Race, (race) => race.classes)
    races?: Race[]
}