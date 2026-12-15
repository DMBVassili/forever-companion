import type { MigrationInterface, QueryRunner } from "typeorm";

export class Catalogue1797323413701 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Tables sans dépendance
        await queryRunner.query(`
            INSERT INTO faction (name) VALUES ('Alliance'), ('Horde')
        `)

        await queryRunner.query(`
            INSERT INTO wow_class (name) VALUES
                ('Guerrier'), ('Paladin'), ('Chasseur'), ('Voleur'), ('Prêtre'),
                ('Chaman'), ('Mage'), ('Démoniste'), ('Druide')
        `)

        await queryRunner.query(`
            INSERT INTO rule_set (name) VALUES ('Normal'), ('PVP'), ('Roleplay')
        `)

        await queryRunner.query(`
            INSERT INTO profession (name, type) VALUES
                ('Alchimie', 'principal'), ('Forge', 'principal'), ('Enchantement', 'principal'),
                ('Ingénierie', 'principal'), ('Herboristerie', 'principal'), ('Travail du cuir', 'principal'),
                ('Minage', 'principal'), ('Dépeçage', 'principal'), ('Couture', 'principal'),
                ('Cuisine', 'secondaire'), ('Pêche', 'secondaire'), ('Secourisme', 'secondaire')
        `)

        // 2. Races : dépendent des factions.
        // Jamais d'id en dur : on retrouve l'id de la faction par son nom (sous-requête).
        // Une seule requête par faction : INSERT ... SELECT insère une ligne par valeur de la liste.
        await queryRunner.query(`
            INSERT INTO race (name, "factionId")
            SELECT r.name, f.id
            FROM (VALUES ('Humain'), ('Nain'), ('Elfe de la nuit'), ('Gnome'), ('Éolide de l''Ordre suprême')) AS r(name)
            CROSS JOIN faction f
            WHERE f.name = 'Alliance'
        `)

        await queryRunner.query(`
            INSERT INTO race (name, "factionId")
            SELECT r.name, f.id
            FROM (VALUES ('Orc'), ('Mort-vivant'), ('Tauren'), ('Troll'), ('Éolide sculpte-vents')) AS r(name)
            CROSS JOIN faction f
            WHERE f.name = 'Horde'
        `)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
         // ⚠️ CASCADE vide aussi game_character, guild et character_profession (voir explications)
        await queryRunner.query(`
            TRUNCATE TABLE race, faction, wow_class, rule_set, profession RESTART IDENTITY CASCADE
        `)
    }

}
