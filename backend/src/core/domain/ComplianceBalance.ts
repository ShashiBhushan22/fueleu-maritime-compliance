export interface ComplianceBalance {
  id: number;
  shipId: string;
  year: number;
  cbGco2eq: number; // Compliance Balance in gCO₂e
  targetIntensity: number; // gCO₂e/MJ
  actualIntensity: number; // gCO₂e/MJ
  energyInScope: number; // MJ
  createdAt: Date;
  updatedAt: Date;
}

export type CreateComplianceBalanceDTO = Omit<ComplianceBalance, 'id' | 'createdAt' | 'updatedAt'>;

export class ComplianceBalanceEntity {
  // Target intensity for 2025 (2% below 91.16 gCO₂e/MJ)
  static readonly TARGET_INTENSITY_2025 = 89.3368;

  constructor(private cb: ComplianceBalance) {}

  get id(): number {
    return this.cb.id;
  }

  get shipId(): string {
    return this.cb.shipId;
  }

  get year(): number {
    return this.cb.year;
  }

  get cbGco2eq(): number {
    return this.cb.cbGco2eq;
  }

  get targetIntensity(): number {
    return this.cb.targetIntensity;
  }

  get actualIntensity(): number {
    return this.cb.actualIntensity;
  }

  get energyInScope(): number {
    return this.cb.energyInScope;
  }

  // Calculate compliance balance
  // CB = (Target - Actual) × Energy in scope
  static calculateCB(
    targetIntensity: number,
    actualIntensity: number,
    energyInScope: number
  ): number {
    return (targetIntensity - actualIntensity) * energyInScope;
  }

  // Check if surplus (positive CB)
  isSurplus(): boolean {
    return this.cb.cbGco2eq > 0;
  }

  // Check if deficit (negative CB)
  isDeficit(): boolean {
    return this.cb.cbGco2eq < 0;
  }

  // Check if compliant
  isCompliant(): boolean {
    return this.cb.cbGco2eq >= 0;
  }

  toJSON(): ComplianceBalance {
    return { ...this.cb };
  }
}
