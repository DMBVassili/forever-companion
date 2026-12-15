import type { MigrationInterface, QueryRunner } from "typeorm";

export class Postgrest1797326388001 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE SCHEMA api`)

        // Une vue par table du catalogue.
        // Noms de colonnes en snake_case : c'est le contrat de l'API publique, indépendant des noms TypeORM ("factionId"...).
        await queryRunner.query(`
            CREATE VIEW api.faction AS
            SELECT id, name FROM public.faction
        `)

        // Race + nom de sa faction : le front n'aura pas à faire la jointure
        await queryRunner.query(`
            CREATE VIEW api.race AS
            SELECT r.id, r.name, r."factionId" AS faction_id, f.name AS faction
            FROM public.race r
            JOIN public.faction f ON f.id = r."factionId"
        `)

        await queryRunner.query(`
            CREATE VIEW api.wow_class AS
            SELECT id, name FROM public.wow_class
        `)

        // Combinaisons jouables, avec les noms lisibles
        await queryRunner.query(`
            CREATE VIEW api.race_class AS
            SELECT rc."raceId" AS race_id, r.name AS race,
                   rc."wowClassId" AS class_id, c.name AS class
            FROM public.race_class rc
            JOIN public.race r ON r.id = rc."raceId"
            JOIN public.wow_class c ON c.id = rc."wowClassId"
        `)

        await queryRunner.query(`
            CREATE VIEW api.rule_set AS
            SELECT id, name FROM public.rule_set
        `)

        // type::text : le JSON renvoie une simple chaîne, sans dépendre du type enum
        await queryRunner.query(`
            CREATE VIEW api.profession AS
            SELECT id, name, type::text AS type FROM public.profession
        `)

        // Rôle anonyme : NOLOGIN = personne ne peut s'y connecter directement.
        // PostgREST s'y "transforme" (SET ROLE) pour chaque requête sans authentification.
        await queryRunner.query(`CREATE ROLE web_anon NOLOGIN`)
        await queryRunner.query(`GRANT USAGE ON SCHEMA api TO web_anon`)
        await queryRunner.query(`GRANT SELECT ON ALL TABLES IN SCHEMA api TO web_anon`)

        // Demande à PostgREST de relire la structure de la base.
        // Le NOTIFY est envoyé au COMMIT de la migration, donc quand tout existe vraiment.
        await queryRunner.query(`NOTIFY pgrst, 'reload schema'`)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP VIEW api.profession`)
        await queryRunner.query(`DROP VIEW api.rule_set`)
        await queryRunner.query(`DROP VIEW api.race_class`)
        await queryRunner.query(`DROP VIEW api.wow_class`)
        await queryRunner.query(`DROP VIEW api.race`)
        await queryRunner.query(`DROP VIEW api.faction`)
        await queryRunner.query(`DROP SCHEMA api`)
        await queryRunner.query(`DROP ROLE web_anon`)
        await queryRunner.query(`NOTIFY pgrst, 'reload schema'`)
    }

}
