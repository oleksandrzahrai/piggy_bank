import { MigrationInterface, QueryRunner } from 'typeorm';

export class Create1778156685286 implements MigrationInterface {
  name = 'Create1778156685286';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `SET search_path TO ${process.env.POSTGRES_SCHEMA}`,
    );
    await queryRunner.query(
      `CREATE TABLE "days" ("id" SERIAL NOT NULL, "dayNumber" integer NOT NULL, "isPaid" boolean NOT NULL DEFAULT false, "paidAt" TIMESTAMP, "userEmail" character varying, "userId" integer, CONSTRAINT "PK_c2c66eb46534bea34ba48cc4d7f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "user" ("email" character varying NOT NULL, "id" SERIAL NOT NULL, "verified_email" boolean NOT NULL DEFAULT false, "name" character varying(64), "given_name" character varying(64), "family_name" character varying(64), "idp" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_95c07c16136adcfdcb8221c1fc9" PRIMARY KEY ("email", "id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "days" ADD CONSTRAINT "FK_8b5eb62fd79f772ecc993cf73df" FOREIGN KEY ("userEmail", "userId") REFERENCES "user"("email","id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `SET search_path TO ${process.env.POSTGRES_SCHEMA}`,
    );
    await queryRunner.query(
      `ALTER TABLE "days" DROP CONSTRAINT "FK_8b5eb62fd79f772ecc993cf73df"`,
    );
    await queryRunner.query(`DROP TABLE "user"`);
    await queryRunner.query(`DROP TABLE "days"`);
  }
}
