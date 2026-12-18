import type { MigrationInterface, QueryRunner } from "typeorm";

export class ProfessionBlizzardId1797506664124 implements MigrationInterface {
    name = 'ProfessionBlizzardId1797506664124'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "profession" ADD "blizzard_id" integer`);
        await queryRunner.query(`ALTER TABLE "profession" ADD CONSTRAINT "UQ_2ec651e2881a57666c65bd96e12" UNIQUE ("blizzard_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "profession" DROP CONSTRAINT "UQ_2ec651e2881a57666c65bd96e12"`);
        await queryRunner.query(`ALTER TABLE "profession" DROP COLUMN "blizzard_id"`);
    }

}
