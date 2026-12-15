import type { MigrationInterface, QueryRunner } from "typeorm";

export class FactionRace1797247503001 implements MigrationInterface {
    name = 'FactionRace1797247503001'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "race" ("id" SERIAL NOT NULL, "name" text NOT NULL, "factionId" integer NOT NULL, CONSTRAINT "UQ_0da77d4ac727f9c13e67166fa88" UNIQUE ("name"), CONSTRAINT "PK_a3068b184130d87a20e516045bb" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "faction" ("id" SERIAL NOT NULL, "name" text NOT NULL, CONSTRAINT "UQ_51b7d060b06c5b3ed9e3411f6bc" UNIQUE ("name"), CONSTRAINT "PK_5935637aa4ecd999ac0555ae5a6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "race" ADD CONSTRAINT "FK_1c8d55b244d97f02aa48c6ac94d" FOREIGN KEY ("factionId") REFERENCES "faction"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "race" DROP CONSTRAINT "FK_1c8d55b244d97f02aa48c6ac94d"`);
        await queryRunner.query(`DROP TABLE "faction"`);
        await queryRunner.query(`DROP TABLE "race"`);
    }

}
