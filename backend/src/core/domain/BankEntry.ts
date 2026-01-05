export interface BankEntry {
  id: number;
  shipId: string;
  year: number;
  amountGco2eq: number; // Amount banked in gCO₂e
  bankedAt: Date;
  appliedAmount: number; // Amount already applied
  remainingAmount: number; // Amount remaining
  createdAt: Date;
  updatedAt: Date;
}

export type CreateBankEntryDTO = Omit<
  BankEntry,
  'id' | 'appliedAmount' | 'remainingAmount' | 'createdAt' | 'updatedAt'
>;

export class BankEntryEntity {
  constructor(private entry: BankEntry) {}

  get id(): number {
    return this.entry.id;
  }

  get shipId(): string {
    return this.entry.shipId;
  }

  get year(): number {
    return this.entry.year;
  }

  get amountGco2eq(): number {
    return this.entry.amountGco2eq;
  }

  get appliedAmount(): number {
    return this.entry.appliedAmount;
  }

  get remainingAmount(): number {
    return this.entry.remainingAmount;
  }

  // Check if amount is available for application
  canApply(amount: number): boolean {
    return this.entry.remainingAmount >= amount && amount > 0;
  }

  // Apply an amount from this bank entry
  applyAmount(amount: number): BankEntryEntity {
    if (!this.canApply(amount)) {
      throw new Error(
        `Cannot apply ${amount}. Only ${this.entry.remainingAmount} available.`
      );
    }

    return new BankEntryEntity({
      ...this.entry,
      appliedAmount: this.entry.appliedAmount + amount,
      remainingAmount: this.entry.remainingAmount - amount,
    });
  }

  isFullyApplied(): boolean {
    return this.entry.remainingAmount === 0;
  }

  toJSON(): BankEntry {
    return { ...this.entry };
  }
}
