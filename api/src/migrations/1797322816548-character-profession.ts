import type { MigrationInterface, QueryRunner } from "typeorm";

export class CharacterProfession1797322816548 implements MigrationInterface {
    name = 'CharacterProfession1797322816548'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "character_profession" ("characterId" integer NOT NULL, "professionId" integer NOT NULL, "skill_level" integer NOT NULL, CONSTRAINT "CHK_skill_level" CHECK ("skill_level" BETWEEN 1 AND 300), CONSTRAINT "PK_b14fd6d5970529ca815b01f3220" PRIMARY KEY ("characterId", "professionId"))`);
        await queryRunner.query(`ALTER TABLE "character_profession" ADD CONSTRAINT "FK_9e8f0d8bffedf25c2692f0aa9df" FOREIGN KEY ("characterId") REFERENCES "game_character"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "character_profession" ADD CONSTRAINT "FK_cf8da09fa4ae6fa8d294a1760fd" FOREIGN KEY ("professionId") REFERENCES "profession"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "character_profession" DROP CONSTRAINT "FK_cf8da09fa4ae6fa8d294a1760fd"`);
        await queryRunner.query(`ALTER TABLE "character_profession" DROP CONSTRAINT "FK_9e8f0d8bffedf25c2692f0aa9df"`);
        await queryRunner.query(`DROP TABLE "character_profession"`);
    }

}
