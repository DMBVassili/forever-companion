import type { MigrationInterface, QueryRunner } from "typeorm";

export class CatalogueGuild1797252550432 implements MigrationInterface {
    name = 'CatalogueGuild1797252550432'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "wow_class" ("id" SERIAL NOT NULL, "name" text NOT NULL, CONSTRAINT "UQ_f4073342d3537296df7116dad13" UNIQUE ("name"), CONSTRAINT "PK_c42b48cb8efb160a267d0bd327c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "guild" ("id" SERIAL NOT NULL, "name" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "ruleSetId" integer NOT NULL, "factionId" integer NOT NULL, CONSTRAINT "PK_cfbbd0a2805cab7053b516068a3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "rule_set" ("id" SERIAL NOT NULL, "name" text NOT NULL, CONSTRAINT "UQ_83c0c9d99730aaf3435f44d4ed7" UNIQUE ("name"), CONSTRAINT "PK_b297de2aa110d7ac081e2bcd05f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."profession_type" AS ENUM('principal', 'secondaire')`);
        await queryRunner.query(`CREATE TABLE "profession" ("id" SERIAL NOT NULL, "name" text NOT NULL, "type" "public"."profession_type" NOT NULL, CONSTRAINT "UQ_3113ca18873244db8aac3441ae6" UNIQUE ("name"), CONSTRAINT "PK_7a54f88e18eaeb628aef171dc52" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "guild" ADD CONSTRAINT "FK_594a41cb9827e3afaafb6d8c15a" FOREIGN KEY ("ruleSetId") REFERENCES "rule_set"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "guild" ADD CONSTRAINT "FK_4e5b6f61e514cd6a2cc1a28330d" FOREIGN KEY ("factionId") REFERENCES "faction"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "guild" DROP CONSTRAINT "FK_4e5b6f61e514cd6a2cc1a28330d"`);
        await queryRunner.query(`ALTER TABLE "guild" DROP CONSTRAINT "FK_594a41cb9827e3afaafb6d8c15a"`);
        await queryRunner.query(`DROP TABLE "profession"`);
        await queryRunner.query(`DROP TYPE "public"."profession_type"`);
        await queryRunner.query(`DROP TABLE "rule_set"`);
        await queryRunner.query(`DROP TABLE "guild"`);
        await queryRunner.query(`DROP TABLE "wow_class"`);
    }

}
