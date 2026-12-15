import type { MigrationInterface, QueryRunner } from "typeorm";

export class UserCharacter1797254417371 implements MigrationInterface {
    name = 'UserCharacter1797254417371'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."guild_role" AS ENUM('maitre', 'officier', 'membre')`);
        await queryRunner.query(`CREATE TABLE "game_character" ("id" SERIAL NOT NULL, "name" text NOT NULL, "level" integer NOT NULL, "role" "public"."guild_role", "userId" integer NOT NULL, "raceId" integer NOT NULL, "wowClassId" integer NOT NULL, "ruleSetId" integer NOT NULL, "guildId" integer, CONSTRAINT "PK_d0b0ce216ca960cb3b43a62051a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "app_user" ("id" SERIAL NOT NULL, "email" text NOT NULL, "pseudo" text NOT NULL, "password_hash" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_3fa909d0e37c531ebc237703391" UNIQUE ("email"), CONSTRAINT "UQ_d9135a4ce523751016bd05161a0" UNIQUE ("pseudo"), CONSTRAINT "PK_22a5c4a3d9b2fb8e4e73fc4ada1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "game_character" ADD CONSTRAINT "FK_8db58bf5b1dc0e130956114fcae" FOREIGN KEY ("userId") REFERENCES "app_user"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "game_character" ADD CONSTRAINT "FK_72e0580fe4ca262ca3fd44179fe" FOREIGN KEY ("raceId") REFERENCES "race"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "game_character" ADD CONSTRAINT "FK_d88235e9cf0c5f485fec382a9a7" FOREIGN KEY ("wowClassId") REFERENCES "wow_class"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "game_character" ADD CONSTRAINT "FK_eda48c38d7fed7a6cfe409f861f" FOREIGN KEY ("ruleSetId") REFERENCES "rule_set"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "game_character" ADD CONSTRAINT "FK_b7983e5350825813724b792fc9b" FOREIGN KEY ("guildId") REFERENCES "guild"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "game_character" DROP CONSTRAINT "FK_b7983e5350825813724b792fc9b"`);
        await queryRunner.query(`ALTER TABLE "game_character" DROP CONSTRAINT "FK_eda48c38d7fed7a6cfe409f861f"`);
        await queryRunner.query(`ALTER TABLE "game_character" DROP CONSTRAINT "FK_d88235e9cf0c5f485fec382a9a7"`);
        await queryRunner.query(`ALTER TABLE "game_character" DROP CONSTRAINT "FK_72e0580fe4ca262ca3fd44179fe"`);
        await queryRunner.query(`ALTER TABLE "game_character" DROP CONSTRAINT "FK_8db58bf5b1dc0e130956114fcae"`);
        await queryRunner.query(`DROP TABLE "app_user"`);
        await queryRunner.query(`DROP TABLE "game_character"`);
        await queryRunner.query(`DROP TYPE "public"."guild_role"`);
    }

}
