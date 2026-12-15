import type { MigrationInterface, QueryRunner } from "typeorm";

export class RaceClassData1797324292646 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
         // On écrit les couples par NOM, et la jointure retrouve les ids.
        await queryRunner.query(`
            INSERT INTO race_class ("raceId", "wowClassId")
            SELECT r.id, c.id
            FROM (VALUES
                ('Humain', 'Guerrier'), ('Humain', 'Paladin'), ('Humain', 'Chasseur'), ('Humain', 'Voleur'),
                ('Humain', 'Prêtre'), ('Humain', 'Mage'), ('Humain', 'Démoniste'),

                ('Nain', 'Guerrier'), ('Nain', 'Paladin'), ('Nain', 'Chasseur'), ('Nain', 'Voleur'),
                ('Nain', 'Prêtre'), ('Nain', 'Chaman'),

                ('Elfe de la nuit', 'Guerrier'), ('Elfe de la nuit', 'Chasseur'), ('Elfe de la nuit', 'Voleur'),
                ('Elfe de la nuit', 'Prêtre'), ('Elfe de la nuit', 'Druide'),

                ('Gnome', 'Guerrier'), ('Gnome', 'Voleur'), ('Gnome', 'Prêtre'), ('Gnome', 'Mage'),
                ('Gnome', 'Démoniste'),

                ('Éolide de l''Ordre suprême', 'Guerrier'), ('Éolide de l''Ordre suprême', 'Chasseur'),
                ('Éolide de l''Ordre suprême', 'Voleur'), ('Éolide de l''Ordre suprême', 'Mage'),
                ('Éolide de l''Ordre suprême', 'Druide'),

                ('Orc', 'Guerrier'), ('Orc', 'Chasseur'), ('Orc', 'Voleur'), ('Orc', 'Chaman'),
                ('Orc', 'Mage'), ('Orc', 'Démoniste'),

                ('Mort-vivant', 'Guerrier'), ('Mort-vivant', 'Paladin'), ('Mort-vivant', 'Voleur'),
                ('Mort-vivant', 'Prêtre'), ('Mort-vivant', 'Mage'), ('Mort-vivant', 'Démoniste'),

                ('Tauren', 'Guerrier'), ('Tauren', 'Chasseur'), ('Tauren', 'Chaman'), ('Tauren', 'Druide'),

                ('Troll', 'Guerrier'), ('Troll', 'Chasseur'), ('Troll', 'Voleur'), ('Troll', 'Prêtre'),
                ('Troll', 'Chaman'), ('Troll', 'Mage'), ('Troll', 'Démoniste'),

                ('Éolide sculpte-vents', 'Guerrier'), ('Éolide sculpte-vents', 'Chasseur'),
                ('Éolide sculpte-vents', 'Voleur'), ('Éolide sculpte-vents', 'Druide'),
                ('Éolide sculpte-vents', 'Chaman')
            ) AS v(race, classe)
            JOIN race r ON r.name = v.race
            JOIN wow_class c ON c.name = v.classe
        `)

        // Garde-fou : une faute de frappe dans un nom ne provoque PAS d'erreur, la ligne est juste ignorée par le JOIN.
        // On vérifie donc le total. Si ça ne fait pas 56 : on lève une erreur, et TypeORM annule toute la migration (transaction).
        const [{ total }] = await queryRunner.query(`SELECT count(*)::int AS total FROM race_class`)
        if (total !== 56) {
            throw new Error(`race_class : 56 combinaisons attendues, ${total} insérées (nom mal orthographié ?)`)
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
         // Rien ne référence race_class : un simple vidage suffit, sans CASCADE
        await queryRunner.query(`DELETE FROM race_class`)
    }

}
