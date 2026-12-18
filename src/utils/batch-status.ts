import { Batch, BatchStatus } from '../entities/batch.entity';
import { Transaction } from '../entities/transaction.entity';
import { AppDataSource } from '../ormconfig';

const UNFINISHED_TRANSACTION_STATUSES = new Set(['pending', 'processing', 'pending_review']);

export function summarizeBatchStatus(statuses: string[]): BatchStatus {
  if (statuses.length && statuses.every((value) => value === 'succeeded')) return 'completed';
  if (statuses.length && statuses.every((value) => value === 'simulated')) return 'simulated';
  if (statuses.some((value) => value === 'failed') && statuses.every((value) => ['succeeded', 'failed'].includes(value))) {
    return 'completed_with_errors';
  }
  if (statuses.length && statuses.every((value) => ['succeeded', 'failed'].includes(value))) {
    return 'completed_with_errors';
  }
  return 'processing';
}

export async function updateBatchStatus(batchId: string) {
  const batchRepo = AppDataSource.getRepository(Batch);
  const batch = await batchRepo.findOneBy({ id: batchId });
  if (!batch) return;

  const transactions = await AppDataSource.getRepository(Transaction).find({
    where: { batch: { id: batchId } },
    select: ['status'],
  });
  const statuses = transactions.map((transaction) => transaction.status);
  const nextStatus = summarizeBatchStatus(statuses);

  if (batch.status === 'paused') {
    const unfinished = statuses.some((status) => UNFINISHED_TRANSACTION_STATUSES.has(status));
    if (unfinished) return;
  }

  await batchRepo.update({ id: batchId }, { status: nextStatus, pausedFrom: null });
}
