import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm'
import { Character } from './Character.js'

// Table "app_user" : "user" est un mot réservé de Postgres
@Entity('app_user')
export class User {

    @PrimaryGeneratedColumn()
    id!: number

    // Deux comptes ne peuvent pas partager le même email ni le même pseudo
    @Column('text', { unique: true })
    email!: string

    @Column('text', { unique: true })
    pseudo!: string

    // select: false -> jamais renvoyé par un find() classique.
    // Il faudra le demander explicitement (uniquement au login).
    @Column('text', { name: 'password_hash', select: false })
    passwordHash!: string

    @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
    createdAt!: Date

    // Côté inverse de POSSEDER : "les personnages de ce compte"
    @OneToMany(() => Character, (character) => character.user)
    characters?: Character[]
}