import { ComplianceBalance } from '../domain/types';

export interface IComplianceService {
  getCB(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance>;
}
