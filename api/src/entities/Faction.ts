import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Race } from "./Race.js";

@Entity()
export class Faction {

    @PrimaryGeneratedColumn()
    id!: number

    @Column('text', {unique: true})
    name!: string
    @OneToMany(() => Race, (race) => race.faction)
    races?: Race[]
}