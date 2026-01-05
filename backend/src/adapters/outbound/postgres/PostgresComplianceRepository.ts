import { IComplianceRepository } from '../../../core/ports/IComplianceRepository';
import { ComplianceBalance, CreateComplianceBalanceDTO } from '../../../core/domain/ComplianceBalance';
import { query } from '../../../infrastructure/db/pool';

export class PostgresComplianceRepository implements IComplianceRepository {
  async findByShipAndYear(shipId: string, year: number): Promise<ComplianceBalance | null> {
    const result = await query(
      'SELECT * FROM ship_compliance WHERE ship_id = $1 AND year = $2',
      [shipId, year]
    );
    return result.rows.length > 0 ? this.mapToComplianceBalance(result.rows[0]) : null;
  }

  async create(cb: CreateComplianceBalanceDTO): Promise<ComplianceBalance> {
    const result = await query(
      `
      INSERT INTO ship_compliance (
        ship_id, year, cb_gco2eq, target_intensity, actual_intensity, energy_in_scope
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `,
      [cb.shipId, cb.year, cb.cbGco2eq, cb.targetIntensity, cb.actualIntensity, cb.energyInScope]
    );
    return this.mapToComplianceBalance(result.rows[0]);
  }

  async update(id: number, data: Partial<ComplianceBalance>): Promise<ComplianceBalance> {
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
      UPDATE ship_compliance
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await query(sql, values);
    return this.mapToComplianceBalance(result.rows[0]);
  }

  async findAll(filters?: { shipId?: string; year?: number }): Promise<ComplianceBalance[]> {
    let sql = 'SELECT * FROM ship_compliance WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (filters?.shipId) {
      sql += ` AND ship_id = $${paramIndex}`;
      params.push(filters.shipId);
      paramIndex++;
    }

    if (filters?.year) {
      sql += ` AND year = $${paramIndex}`;
      params.push(filters.year);
      paramIndex++;
    }

    sql += ' ORDER BY year DESC, ship_id';

    const result = await query(sql, params);
    return result.rows.map(this.mapToComplianceBalance);
  }

  private mapToComplianceBalance(row: any): ComplianceBalance {
    return {
      id: row.id,
      shipId: row.ship_id,
      year: row.year,
      cbGco2eq: parseFloat(row.cb_gco2eq),
      targetIntensity: parseFloat(row.target_intensity),
      actualIntensity: parseFloat(row.actual_intensity),
      energyInScope: parseFloat(row.energy_in_scope),
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  private camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }
}
