import { IBankingRepository } from '../../../core/ports/IBankingRepository';
import { BankEntry, CreateBankEntryDTO } from '../../../core/domain/BankEntry';
import { query } from '../../../infrastructure/db/pool';

export class PostgresBankingRepository implements IBankingRepository {
  async findByShipAndYear(shipId: string, year: number): Promise<BankEntry[]> {
    const result = await query(
      'SELECT * FROM bank_entries WHERE ship_id = $1 AND year = $2 ORDER BY banked_at',
      [shipId, year]
    );
    return result.rows.map(this.mapToBankEntry);
  }

  async findById(id: number): Promise<BankEntry | null> {
    const result = await query('SELECT * FROM bank_entries WHERE id = $1', [id]);
    return result.rows.length > 0 ? this.mapToBankEntry(result.rows[0]) : null;
  }

  async create(entry: CreateBankEntryDTO & { appliedAmount: number; remainingAmount: number }): Promise<BankEntry> {
    const result = await query(
      `
      INSERT INTO bank_entries (
        ship_id, year, amount_gco2eq, banked_at, applied_amount, remaining_amount
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
      [
        entry.shipId,
        entry.year,
        entry.amountGco2eq,
        entry.bankedAt,
        entry.appliedAmount,
        entry.remainingAmount,
      ]
    );
    return this.mapToBankEntry(result.rows[0]);
  }

  async update(id: number, data: Partial<BankEntry>): Promise<BankEntry> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${this.camelToSnake(key)} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    });

    values.push(id);
    const sql = `
      UPDATE bank_entries
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await query(sql, values);
    return this.mapToBankEntry(result.rows[0]);
  }

  async getTotalBanked(shipId: string): Promise<number> {
    const result = await query(
      'SELECT COALESCE(SUM(amount_gco2eq), 0) as total FROM bank_entries WHERE ship_id = $1',
      [shipId]
    );
    return parseFloat(result.rows[0].total);
  }

  async getTotalRemaining(shipId: string): Promise<number> {
    const result = await query(
      'SELECT COALESCE(SUM(remaining_amount), 0) as total FROM bank_entries WHERE ship_id = $1',
      [shipId]
    );
    return parseFloat(result.rows[0].total);
  }

  private mapToBankEntry(row: any): BankEntry {
    return {
      id: row.id,
      shipId: row.ship_id,
      year: row.year,
      amountGco2eq: parseFloat(row.amount_gco2eq),
      bankedAt: new Date(row.banked_at),
      appliedAmount: parseFloat(row.applied_amount),
      remainingAmount: parseFloat(row.remaining_amount),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  private camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }
}
