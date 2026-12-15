import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm'

// Liste fermée des types de métier.
// Exportée pour être réutilisée ailleurs (services, validation...).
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

    // type: 'enum' -> Postgres crée un vrai TYPE ENUM et refusera toute autre valeur.
    // enumName -> nom lisible du type en base (sinon : "profession_type_enum").
    @Column({ type: 'enum', enum: ProfessionType, enumName: 'profession_type' })
    type!: ProfessionType
}