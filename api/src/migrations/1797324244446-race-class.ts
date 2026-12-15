import type { MigrationInterface, QueryRunner } from "typeorm";

export class RaceClass1797324244446 implements MigrationInterface {
    name = 'RaceClass1797324244446'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "race_class" ("raceId" integer NOT NULL, "wowClassId" integer NOT NULL, CONSTRAINT "PK_769a6cfe3640a04dec68990d966" PRIMARY KEY ("raceId", "wowClassId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_a7e8428c8d850e8f3c82066a32" ON "race_class"  ("raceId") `);
        await queryRunner.query(`CREATE INDEX "IDX_2ac186b1d3c05631ec7b1e1036" ON "race_class"  ("wowClassId") `);
        await queryRunner.query(`ALTER TABLE "race_class" ADD CONSTRAINT "FK_a7e8428c8d850e8f3c82066a321" FOREIGN KEY ("raceId") REFERENCES "race"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "race_class" ADD CONSTRAINT "FK_2ac186b1d3c05631ec7b1e1036c" FOREIGN KEY ("wowClassId") REFERENCES "wow_class"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "race_class" DROP CONSTRAINT "FK_2ac186b1d3c05631ec7b1e1036c"`);
        await queryRunner.query(`ALTER TABLE "race_class" DROP CONSTRAINT "FK_a7e8428c8d850e8f3c82066a321"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2ac186b1d3c05631ec7b1e1036"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a7e8428c8d850e8f3c82066a32"`);
        await queryRunner.query(`DROP TABLE "race_class"`);
    }

}
