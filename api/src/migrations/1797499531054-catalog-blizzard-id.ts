import type { MigrationInterface, QueryRunner } from "typeorm";

export class CatalogBlizzardId1797499531054 implements MigrationInterface {
    name = 'CatalogBlizzardId1797499531054'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "wow_class" ADD "blizzard_id" integer`);
        await queryRunner.query(`ALTER TABLE "wow_class" ADD CONSTRAINT "UQ_25436cd64c59febead8446d37a5" UNIQUE ("blizzard_id")`);
        await queryRunner.query(`ALTER TABLE "race" ADD "blizzard_id" integer`);
        await queryRunner.query(`ALTER TABLE "race" ADD CONSTRAINT "UQ_d6f42296931ba4b40b292ad7e05" UNIQUE ("blizzard_id")`);
        await queryRunner.query(`ALTER TABLE "rule_set" ADD "blizzard_id" integer`);
        await queryRunner.query(`ALTER TABLE "rule_set" ADD CONSTRAINT "UQ_70a2f0ecee9ecc82d6a5ae89ede" UNIQUE ("blizzard_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "rule_set" DROP CONSTRAINT "UQ_70a2f0ecee9ecc82d6a5ae89ede"`);
        await queryRunner.query(`ALTER TABLE "rule_set" DROP COLUMN "blizzard_id"`);
        await queryRunner.query(`ALTER TABLE "race" DROP CONSTRAINT "UQ_d6f42296931ba4b40b292ad7e05"`);
        await queryRunner.query(`ALTER TABLE "race" DROP COLUMN "blizzard_id"`);
        await queryRunner.query(`ALTER TABLE "wow_class" DROP CONSTRAINT "UQ_25436cd64c59febead8446d37a5"`);
        await queryRunner.query(`ALTER TABLE "wow_class" DROP COLUMN "blizzard_id"`);
    }

}
