import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1774947389002 implements MigrationInterface {
  name = 'Migration1774947389002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."subscriptions_status_enum" AS ENUM('active', 'inactive')`,
    );
    await queryRunner.query(
      `CREATE TABLE "subscriptions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "deleted_at" TIMESTAMP WITH TIME ZONE, "created_at_ip" character varying, "updated_at_ip" character varying, "deleted_at_ip" character varying, "user_id" uuid NOT NULL, "stripe_customer_id" character varying NOT NULL, "status" "public"."subscriptions_status_enum" NOT NULL DEFAULT 'inactive', "expires_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_a87248d73155605cf782be9ee5e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d0a95ef8a28188364c546eb65c" ON "subscriptions" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "paid_gallery_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "deleted_at" TIMESTAMP WITH TIME ZONE, "created_at_ip" character varying, "updated_at_ip" character varying, "deleted_at_ip" character varying, "gallery_id" uuid NOT NULL, "artwork_id" uuid NOT NULL, CONSTRAINT "UQ_4daf8fa470f59c92fb38714dc60" UNIQUE ("gallery_id", "artwork_id"), CONSTRAINT "PK_7eef785c07938334388c924c5ce" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "paid_gallery_purchases" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "deleted_at" TIMESTAMP WITH TIME ZONE, "created_at_ip" character varying, "updated_at_ip" character varying, "deleted_at_ip" character varying, "user_id" uuid NOT NULL, "gallery_id" uuid NOT NULL, CONSTRAINT "UQ_3be9d65362015124093904799e7" UNIQUE ("user_id", "gallery_id"), CONSTRAINT "PK_f62f8b62fccd59f16f2fcb96f8f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "paid_galleries" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "deleted_at" TIMESTAMP WITH TIME ZONE, "created_at_ip" character varying, "updated_at_ip" character varying, "deleted_at_ip" character varying, "user_id" uuid NOT NULL, "title" character varying NOT NULL, "price" numeric(10,2) NOT NULL, CONSTRAINT "PK_6f32c34c651169018c981d2bc52" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c9c9f60f2e044fbf2e3d6fb60d" ON "paid_galleries" ("user_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "artworks" ADD "is_ai_generated" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "artworks" ADD "is_mature" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "artworks" ADD "publish_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "show_mature_content" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_d0a95ef8a28188364c546eb65c1" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "paid_gallery_items" ADD CONSTRAINT "FK_a3694b4a8c3efa3ae005d16b83e" FOREIGN KEY ("gallery_id") REFERENCES "paid_galleries"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "paid_gallery_items" ADD CONSTRAINT "FK_5b56415bacd510289df2c4deaec" FOREIGN KEY ("artwork_id") REFERENCES "artworks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "paid_gallery_purchases" ADD CONSTRAINT "FK_619edfd5c74798e3229706cc4ec" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "paid_gallery_purchases" ADD CONSTRAINT "FK_2ca4e4bc34a35ab69235b875d7b" FOREIGN KEY ("gallery_id") REFERENCES "paid_galleries"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "paid_galleries" ADD CONSTRAINT "FK_c9c9f60f2e044fbf2e3d6fb60de" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "paid_galleries" DROP CONSTRAINT "FK_c9c9f60f2e044fbf2e3d6fb60de"`,
    );
    await queryRunner.query(
      `ALTER TABLE "paid_gallery_purchases" DROP CONSTRAINT "FK_2ca4e4bc34a35ab69235b875d7b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "paid_gallery_purchases" DROP CONSTRAINT "FK_619edfd5c74798e3229706cc4ec"`,
    );
    await queryRunner.query(
      `ALTER TABLE "paid_gallery_items" DROP CONSTRAINT "FK_5b56415bacd510289df2c4deaec"`,
    );
    await queryRunner.query(
      `ALTER TABLE "paid_gallery_items" DROP CONSTRAINT "FK_a3694b4a8c3efa3ae005d16b83e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_d0a95ef8a28188364c546eb65c1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" DROP COLUMN "show_mature_content"`,
    );
    await queryRunner.query(`ALTER TABLE "artworks" DROP COLUMN "publish_at"`);
    await queryRunner.query(`ALTER TABLE "artworks" DROP COLUMN "is_mature"`);
    await queryRunner.query(
      `ALTER TABLE "artworks" DROP COLUMN "is_ai_generated"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_c9c9f60f2e044fbf2e3d6fb60d"`,
    );
    await queryRunner.query(`DROP TABLE "paid_galleries"`);
    await queryRunner.query(`DROP TABLE "paid_gallery_purchases"`);
    await queryRunner.query(`DROP TABLE "paid_gallery_items"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d0a95ef8a28188364c546eb65c"`,
    );
    await queryRunner.query(`DROP TABLE "subscriptions"`);
    await queryRunner.query(`DROP TYPE "public"."subscriptions_status_enum"`);
  }
}
