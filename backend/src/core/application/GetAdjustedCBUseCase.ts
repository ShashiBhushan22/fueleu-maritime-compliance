import { IComplianceRepository } from '../ports/IComplianceRepository';
import { IBankingRepository } from '../ports/IBankingRepository';
import { ComplianceBalanceEntity } from '../domain/ComplianceBalance';

export interface AdjustedCBResult {
  shipId: string;
  year: number;
  cbOriginal: number;
  bankedApplied: number;
  adjustedCB: number;
}

export class GetAdjustedCBUseCase {
  constructor(
    private complianceRepository: IComplianceRepository,
    private bankingRepository: IBankingRepository
  ) {}

  async execute(shipId: string, year: number): Promise<AdjustedCBResult> {
    // Get original CB
    const cb = await this.complianceRepository.findByShipAndYear(shipId, year);
    if (!cb) {
      throw new Error(`No compliance balance found for ship ${shipId} in year ${year}`);
    }

    const cbEntity = new ComplianceBalanceEntity(cb);

    // Get total banked amount applied
    const bankEntries = await this.bankingRepository.findByShipAndYear(shipId, year);
    const bankedApplied = bankEntries.reduce((sum, entry) => sum + entry.appliedAmount, 0);

    // Adjusted CB = Original CB + Banked Applied
    const adjustedCB = cbEntity.cbGco2eq + bankedApplied;

    return {
      shipId,
      year,
      cbOriginal: cbEntity.cbGco2eq,
      bankedApplied,
      adjustedCB,
    };
  }
}
