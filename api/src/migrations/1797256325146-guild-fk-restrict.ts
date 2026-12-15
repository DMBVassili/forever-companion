import type { MigrationInterface, QueryRunner } from "typeorm";

export class GuildFkRestrict1797256325146 implements MigrationInterface {
    name = 'GuildFkRestrict1797256325146'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "guild" DROP CONSTRAINT "FK_594a41cb9827e3afaafb6d8c15a"`);
        await queryRunner.query(`ALTER TABLE "guild" DROP CONSTRAINT "FK_4e5b6f61e514cd6a2cc1a28330d"`);
        await queryRunner.query(`ALTER TABLE "guild" ADD CONSTRAINT "FK_594a41cb9827e3afaafb6d8c15a" FOREIGN KEY ("ruleSetId") REFERENCES "rule_set"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "guild" ADD CONSTRAINT "FK_4e5b6f61e514cd6a2cc1a28330d" FOREIGN KEY ("factionId") REFERENCES "faction"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "guild" DROP CONSTRAINT "FK_4e5b6f61e514cd6a2cc1a28330d"`);
        await queryRunner.query(`ALTER TABLE "guild" DROP CONSTRAINT "FK_594a41cb9827e3afaafb6d8c15a"`);
        await queryRunner.query(`ALTER TABLE "guild" ADD CONSTRAINT "FK_4e5b6f61e514cd6a2cc1a28330d" FOREIGN KEY ("factionId") REFERENCES "faction"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "guild" ADD CONSTRAINT "FK_594a41cb9827e3afaafb6d8c15a" FOREIGN KEY ("ruleSetId") REFERENCES "rule_set"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
