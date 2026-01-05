import { BankEntry, CreateBankEntryDTO } from '../domain/BankEntry';

export interface IBankingRepository {
  findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]>;
  findById(id: number): Promise<BankEntry | null>;
  create(entry: CreateBankEntryDTO): Promise<BankEntry>;
  update(id: number, data: Partial<BankEntry>): Promise<BankEntry>;
  getTotalBanked(shipId: string): Promise<number>;
  getTotalRemaining(shipId: string): Promise<number>;
}
