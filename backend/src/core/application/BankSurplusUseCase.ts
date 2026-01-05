import { IBankingRepository } from '../ports/IBankingRepository';
import { IComplianceRepository } from '../ports/IComplianceRepository';
import { BankEntryEntity } from '../domain/BankEntry';
import { ComplianceBalanceEntity } from '../domain/ComplianceBalance';

export interface BankSurplusInput {
  shipId: string;
  year: number;
}

export class BankSurplusUseCase {
  constructor(
    private bankingRepository: IBankingRepository,
    private complianceRepository: IComplianceRepository
  ) {}

  async execute(input: BankSurplusInput): Promise<BankEntryEntity> {
    // Get current CB
    const cb = await this.complianceRepository.findByShipAndYear(input.shipId, input.year);
    if (!cb) {
      throw new Error(`No compliance balance found for ship ${input.shipId} in year ${input.year}`);
    }

    const cbEntity = new ComplianceBalanceEntity(cb);

    // Check if CB is positive (surplus)
    if (!cbEntity.isSurplus()) {
      throw new Error(`Cannot bank negative or zero CB. Current CB: ${cbEntity.cbGco2eq}`);
    }

    // Create bank entry
    const bankEntry = await this.bankingRepository.create({
      shipId: input.shipId,
      year: input.year,
      amountGco2eq: cbEntity.cbGco2eq,
      bankedAt: new Date(),
      appliedAmount: 0,
      remainingAmount: cbEntity.cbGco2eq,
    });

    return new BankEntryEntity(bankEntry);
  }
}
