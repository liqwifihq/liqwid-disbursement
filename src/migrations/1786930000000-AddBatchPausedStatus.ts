import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBatchPausedStatus1786930000000 implements MigrationInterface {
  name = 'AddBatchPausedStatus1786930000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "batch" DROP CONSTRAINT "CHK_batch_status"`);
    await queryRunner.query(`
      ALTER TABLE "batch"
      ADD CONSTRAINT "CHK_batch_status"
      CHECK ("status" IN ('ready','approved','processing','paused','completed','completed_with_errors','simulated'))
    `);
    await queryRunner.query(`
      ALTER TABLE "batch"
      ADD COLUMN "pausedFrom" character varying
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "batch" DROP COLUMN "pausedFrom"`);
    await queryRunner.query(`ALTER TABLE "batch" DROP CONSTRAINT "CHK_batch_status"`);
    await queryRunner.query(`
      ALTER TABLE "batch"
      ADD CONSTRAINT "CHK_batch_status"
      CHECK ("status" IN ('ready','approved','processing','completed','completed_with_errors','simulated'))
    `);
  }
}
