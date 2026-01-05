import { IBankingRepository } from '../ports/IBankingRepository';
import { IComplianceRepository } from '../ports/IComplianceRepository';
import { BankEntryEntity } from '../domain/BankEntry';

export interface ApplyBankedInput {
  shipId: string;
  year: number;
  amount: number;
}

export interface ApplyBankedResult {
  shipId: string;
  year: number;
  amountApplied: number;
  cbBefore: number;
  cbAfter: number;
  bankEntriesUpdated: number;
}

export class ApplyBankedUseCase {
  constructor(
    private bankingRepository: IBankingRepository,
    private complianceRepository: IComplianceRepository
  ) {}

  async execute(input: ApplyBankedInput): Promise<ApplyBankedResult> {
    // Validate amount
    if (input.amount <= 0) {
      throw new Error('Amount must be positive');
    }

    // Get current CB
    const cb = await this.complianceRepository.findByShipAndYear(input.shipId, input.year);
    if (!cb) {
      throw new Error(`No compliance balance found for ship ${input.shipId} in year ${input.year}`);
    }

    const cbBefore = cb.cbGco2eq;

    // Get available banked surplus
    const totalRemaining = await this.bankingRepository.getTotalRemaining(input.shipId);
    if (totalRemaining < input.amount) {
      throw new Error(
        `Insufficient banked surplus. Requested: ${input.amount}, Available: ${totalRemaining}`
      );
    }

    // Apply from bank entries (FIFO)
    let remainingToApply = input.amount;
    let entriesUpdated = 0;
    const bankEntries = await this.bankingRepository.findByShipAndYear(input.shipId, input.year);

    // Sort by bankedAt (oldest first)
    const sortedEntries = bankEntries
      .filter((entry) => entry.remainingAmount > 0)
      .sort((a, b) => a.bankedAt.getTime() - b.bankedAt.getTime());

    for (const entry of sortedEntries) {
      if (remainingToApply <= 0) break;

      const entryEntity = new BankEntryEntity(entry);
      const amountToApply = Math.min(entryEntity.remainingAmount, remainingToApply);

      const updatedEntry = entryEntity.applyAmount(amountToApply);
      await this.bankingRepository.update(entry.id, {
        appliedAmount: updatedEntry.appliedAmount,
        remainingAmount: updatedEntry.remainingAmount,
      });

      remainingToApply -= amountToApply;
      entriesUpdated++;
    }

    // Update CB
    const cbAfter = cbBefore + input.amount;
    await this.complianceRepository.update(cb.id, {
      cbGco2eq: cbAfter,
    });

    return {
      shipId: input.shipId,
      year: input.year,
      amountApplied: input.amount,
      cbBefore,
      cbAfter,
      bankEntriesUpdated: entriesUpdated,
    };
  }
}
