import { Entity, PrimaryColumn, Column, ManyToOne, JoinColumn, Check } from 'typeorm'
import { Character } from './Character.js'
import { Profession } from './Profession.js'

// Association EXERCER : N,N qui porte un attribut (skill_level), donc une vraie entité plutôt qu'un @ManyToMany.
// @Check : 1 <= skill_level <= 300 (cap des métiers sur WoW Forever).
// L'expression est du SQL brut : on y écrit le nom de la COLONNE en base, pas celui de la propriété TS.
@Entity('character_profession')
@Check('CHK_skill_level', '"skill_level" BETWEEN 1 AND 300')
export class CharacterProfession {

    // Clé primaire composite = le couple (personnage, métier).
    // Un personnage ne peut donc pas avoir deux fois le même métier.
    @PrimaryColumn('integer')
    characterId!: number

    @PrimaryColumn('integer')
    professionId!: number

    // Le @JoinColumn pointe sur la MÊME colonne que le @PrimaryColumn :
    // la colonne est à la fois clé primaire et clé étrangère.
    // CASCADE : personnage supprimé -> ses lignes de métier n'ont plus de sens.
    @ManyToOne(() => Character, (character) => character.professions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'characterId' })
    character!: Character

    // RESTRICT : un métier est une donnée de référence, on ne le supprime pas s'il est exercé.
    @ManyToOne(() => Profession, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'professionId' })
    profession!: Profession

    @Column('integer', { name: 'skill_level' })
    skillLevel!: number
}