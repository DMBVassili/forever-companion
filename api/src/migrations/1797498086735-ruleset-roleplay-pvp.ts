import type { MigrationInterface, QueryRunner } from "typeorm";

export class RulesetRoleplayPvp1797498086735 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`INSERT INTO rule_set (name) VALUES ('Roleplay PVP')`)
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM rule_set WHERE name = 'Roleplay PVP'`)
    }

}
