import { ComplianceBalance, CreateComplianceBalanceDTO } from '../domain/ComplianceBalance';

export interface IComplianceRepository {
  findByShipAndYear(shipId: string, year: number): Promise<ComplianceBalance | null>;
  create(cb: CreateComplianceBalanceDTO): Promise<ComplianceBalance>;
  update(id: number, data: Partial<ComplianceBalance>): Promise<ComplianceBalance>;
  findAll(filters?: { shipId?: string; year?: number }): Promise<ComplianceBalance[]>;
}
