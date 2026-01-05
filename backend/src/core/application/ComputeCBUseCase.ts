import { IComplianceRepository } from '../ports/IComplianceRepository';
import { ComplianceBalanceEntity } from '../domain/ComplianceBalance';

export interface ComputeCBInput {
  shipId: string;
  year: number;
  actualIntensity: number; // gCO₂e/MJ
  energyInScope: number; // MJ
  targetIntensity?: number; // Optional, defaults to 2025 target
}

export class ComputeCBUseCase {
  constructor(private complianceRepository: IComplianceRepository) {}

  async execute(input: ComputeCBInput): Promise<ComplianceBalanceEntity> {
    const targetIntensity =
      input.targetIntensity || ComplianceBalanceEntity.TARGET_INTENSITY_2025;

    const cbValue = ComplianceBalanceEntity.calculateCB(
      targetIntensity,
      input.actualIntensity,
      input.energyInScope
    );

    // Check if CB already exists for this ship and year
    const existing = await this.complianceRepository.findByShipAndYear(
      input.shipId,
      input.year
    );

    let cb;
    if (existing) {
      // Update existing
      cb = await this.complianceRepository.update(existing.id, {
        cbGco2eq: cbValue,
        targetIntensity,
        actualIntensity: input.actualIntensity,
        energyInScope: input.energyInScope,
      });
    } else {
      // Create new
      cb = await this.complianceRepository.create({
        shipId: input.shipId,
        year: input.year,
        cbGco2eq: cbValue,
        targetIntensity,
        actualIntensity: input.actualIntensity,
        energyInScope: input.energyInScope,
      });
    }

    return new ComplianceBalanceEntity(cb);
  }
}
