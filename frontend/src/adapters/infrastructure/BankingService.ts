import { IBankingService } from '../../core/ports/IBankingService';
import { BankEntry } from '../../core/domain/types';
import { apiClient } from './apiClient';

export class BankingService implements IBankingService {
  async getRecords(
    shipId: string,
    year: number
  ): Promise<{
    records: BankEntry[];
    summary: {
      totalBanked: number;
      totalRemaining: number;
      totalApplied: number;
    };
  }> {
    const response = await apiClient.get('/banking/records', {
      params: { shipId, year },
    });
    return response.data.data;
  }

  async bankSurplus(shipId: string, year: number): Promise<BankEntry> {
    const response = await apiClient.post('/banking/bank', {
      shipId,
      year,
    });
    return response.data.data;
  }

  async applyBanked(
    shipId: string,
    year: number,
    amount: number
  ): Promise<{
    shipId: string;
    year: number;
    amountApplied: number;
    cbBefore: number;
    cbAfter: number;
  }> {
    const response = await apiClient.post('/banking/apply', {
      shipId,
      year,
      amount,
    });
    return response.data.data;
  }
}
