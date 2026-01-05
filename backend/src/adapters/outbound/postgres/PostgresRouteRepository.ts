import { IRouteRepository } from '../../../core/ports/IRouteRepository';
import { Route, CreateRouteDTO } from '../../../core/domain/Route';
import { query } from '../../../infrastructure/db/pool';

export class PostgresRouteRepository implements IRouteRepository {
  async findAll(filters?: {
    vesselType?: string;
    fuelType?: string;
    year?: number;
  }): Promise<Route[]> {
    let sql = 'SELECT * FROM routes WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;

    if (filters?.vesselType) {
      sql += ` AND vessel_type = $${paramIndex}`;
      params.push(filters.vesselType);
      paramIndex++;
    }

    if (filters?.fuelType) {
      sql += ` AND fuel_type = $${paramIndex}`;
      params.push(filters.fuelType);
      paramIndex++;
    }

    if (filters?.year) {
      sql += ` AND year = $${paramIndex}`;
      params.push(filters.year);
      paramIndex++;
    }

    sql += ' ORDER BY year DESC, route_id';

    const result = await query(sql, params);
    return result.rows.map(this.mapToRoute);
  }

  async findById(id: number): Promise<Route | null> {
    const result = await query('SELECT * FROM routes WHERE id = $1', [id]);
    return result.rows.length > 0 ? this.mapToRoute(result.rows[0]) : null;
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    const result = await query('SELECT * FROM routes WHERE route_id = $1', [routeId]);
    return result.rows.length > 0 ? this.mapToRoute(result.rows[0]) : null;
  }

  async findBaseline(): Promise<Route | null> {
    const result = await query('SELECT * FROM routes WHERE is_baseline = true LIMIT 1');
    return result.rows.length > 0 ? this.mapToRoute(result.rows[0]) : null;
  }

  async create(route: CreateRouteDTO): Promise<Route> {
    const result = await query(
      `
      INSERT INTO routes (
        route_id, vessel_type, fuel_type, year, ghg_intensity,
        fuel_consumption, distance, total_emissions, is_baseline
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `,
      [
        route.routeId,
        route.vesselType,
        route.fuelType,
        route.year,
        route.ghgIntensity,
        route.fuelConsumption,
        route.distance,
        route.totalEmissions,
        route.isBaseline,
      ]
    );
    return this.mapToRoute(result.rows[0]);
  }

  async update(id: number, data: Partial<Route>): Promise<Route> {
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
      UPDATE routes
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await query(sql, values);
    return this.mapToRoute(result.rows[0]);
  }

  async setBaseline(routeId: string): Promise<Route> {
    await this.clearAllBaselines();
    const result = await query(
      `
      UPDATE routes
      SET is_baseline = true, updated_at = CURRENT_TIMESTAMP
      WHERE route_id = $1
      RETURNING *
    `,
      [routeId]
    );
    return this.mapToRoute(result.rows[0]);
  }

  async clearAllBaselines(): Promise<void> {
    await query('UPDATE routes SET is_baseline = false WHERE is_baseline = true');
  }

  private mapToRoute(row: any): Route {
    return {
      id: row.id,
      routeId: row.route_id,
      vesselType: row.vessel_type,
      fuelType: row.fuel_type,
      year: row.year,
      ghgIntensity: parseFloat(row.ghg_intensity),
      fuelConsumption: parseFloat(row.fuel_consumption),
      distance: parseFloat(row.distance),
      totalEmissions: parseFloat(row.total_emissions),
      isBaseline: row.is_baseline,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  private camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  }
}
