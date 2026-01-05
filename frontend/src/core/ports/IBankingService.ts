import { BankEntry } from '../domain/types';

export interface IBankingService {
  getRecords(shipId: string, year: number): Promise<{
    records: BankEntry[];
    summary: {
      totalBanked: number;
      totalRemaining: number;
      totalApplied: number;
    };
  }>;
  bankSurplus(shipId: string, year: number): Promise<BankEntry>;
  applyBanked(shipId: string, year: number, amount: number): Promise<{
    shipId: string;
    year: number;
    amountApplied: number;
    cbBefore: number;
    cbAfter: number;
  }>;
}
