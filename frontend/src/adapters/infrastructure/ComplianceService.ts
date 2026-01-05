import { IComplianceService } from '../../core/ports/IComplianceService';
import { ComplianceBalance } from '../../core/domain/types';
import { apiClient } from './apiClient';

export class ComplianceService implements IComplianceService {
  async getCB(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await apiClient.get('/compliance/cb', {
      params: { shipId, year },
    });
    return response.data.data;
  }

  async getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await apiClient.get('/compliance/adjusted-cb', {
      params: { shipId, year },
    });
    return response.data.data;
  }
}
