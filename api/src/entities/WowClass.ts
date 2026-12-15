import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm'
import { Race } from './Race.js'

// "class" est un mot réservé en TS -> la classe s'appelle WowClass.
// On fixe le nom de table pour qu'il colle au MLD (wow_class).
@Entity('wow_class')
export class WowClass {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text', { unique: true })
    name!: string

    @ManyToMany(() => Race, (race) => race.classes)
    races?: Race[]
}