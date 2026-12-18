import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm'

export enum ProfessionType {
    PRINCIPAL = 'principal',
    SECONDAIRE = 'secondaire',
}

@Entity()
export class Profession {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text', { unique: true })
    name!: string

    @Column({ type: 'enum', enum: ProfessionType, enumName: 'profession_type' })
    type!: ProfessionType

    @Column('integer', { name: 'blizzard_id', nullable: true, unique: true })
    blizzardId!: number | null
}