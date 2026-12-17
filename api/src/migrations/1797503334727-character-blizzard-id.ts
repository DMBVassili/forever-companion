import type { MigrationInterface, QueryRunner } from "typeorm";

export class CharacterBlizzardId1797503334727 implements MigrationInterface {
    name = 'CharacterBlizzardId1797503334727'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "game_character" ADD "blizzard_id" integer`);
        await queryRunner.query(`ALTER TABLE "game_character" ADD CONSTRAINT "UQ_character_user_blizzard" UNIQUE ("userId", "blizzard_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "game_character" DROP CONSTRAINT "UQ_character_user_blizzard"`);
        await queryRunner.query(`ALTER TABLE "game_character" DROP COLUMN "blizzard_id"`);
    }

}
