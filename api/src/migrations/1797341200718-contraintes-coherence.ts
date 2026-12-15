import type { MigrationInterface, QueryRunner } from "typeorm";

export class ContraintesCoherence1797341200718 implements MigrationInterface {
    name = 'ContraintesCoherence1797341200718'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "race" DROP CONSTRAINT "FK_1c8d55b244d97f02aa48c6ac94d"`);
        await queryRunner.query(`ALTER TABLE "game_character" ADD CONSTRAINT "CHK_level" CHECK ("level" BETWEEN 1 AND 60)`);
        await queryRunner.query(`ALTER TABLE "race" ADD CONSTRAINT "FK_1c8d55b244d97f02aa48c6ac94d" FOREIGN KEY ("factionId") REFERENCES "faction"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "race" DROP CONSTRAINT "FK_1c8d55b244d97f02aa48c6ac94d"`);
        await queryRunner.query(`ALTER TABLE "game_character" DROP CONSTRAINT "CHK_level"`);
        await queryRunner.query(`ALTER TABLE "race" ADD CONSTRAINT "FK_1c8d55b244d97f02aa48c6ac94d" FOREIGN KEY ("factionId") REFERENCES "faction"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
