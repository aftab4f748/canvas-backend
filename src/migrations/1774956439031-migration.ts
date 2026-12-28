import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1774956439031 implements MigrationInterface {
  name = 'Migration1774956439031';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."tokens_device_type_enum" AS ENUM('web', 'mobile', 'desktop')`,
    );
    await queryRunner.query(
      `CREATE TABLE "tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "deleted_at" TIMESTAMP WITH TIME ZONE, "created_at_ip" character varying, "updated_at_ip" character varying, "deleted_at_ip" character varying, "user_id" uuid NOT NULL, "hashed_refresh_token" text, "device_id" character varying, "device_name" character varying, "device_type" "public"."tokens_device_type_enum", "login_at" TIMESTAMP WITH TIME ZONE, "logout_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_3001e89ada36263dabf1fb6210a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8769073e38c365f315426554ca" ON "tokens" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_token_user_logout" ON "tokens" ("user_id", "logout_at") `,
    );
    await queryRunner.query(
      `ALTER TABLE "tokens" ADD CONSTRAINT "FK_8769073e38c365f315426554ca5" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "tokens" DROP CONSTRAINT "FK_8769073e38c365f315426554ca5"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_token_user_logout"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_8769073e38c365f315426554ca"`,
    );
    await queryRunner.query(`DROP TABLE "tokens"`);
    await queryRunner.query(`DROP TYPE "public"."tokens_device_type_enum"`);
  }
}
