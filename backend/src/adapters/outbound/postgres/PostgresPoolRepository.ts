import { IPoolRepository } from '../../../core/ports/IPoolRepository';
import { Pool, PoolMember, CreatePoolDTO, CreatePoolMemberDTO } from '../../../core/domain/Pool';
import { query, getClient } from '../../../infrastructure/db/pool';

export class PostgresPoolRepository implements IPoolRepository {
  async findById(id: number): Promise<{ pool: Pool; members: PoolMember[] } | null> {
    const poolResult = await query('SELECT * FROM pools WHERE id = $1', [id]);
    if (poolResult.rows.length === 0) {
      return null;
    }

    const pool = this.mapToPool(poolResult.rows[0]);
    const members = await this.findPoolMembers(id);

    return { pool, members };
  }

  async findByYear(year: number): Promise<Pool[]> {
    const result = await query('SELECT * FROM pools WHERE year = $1 ORDER BY created_at DESC', [
      year,
    ]);
    return result.rows.map(this.mapToPool);
  }

  async createPool(pool: CreatePoolDTO): Promise<Pool> {
    const result = await query(
      `
      INSERT INTO pools (year)
      VALUES ($1)
      RETURNING *
    `,
      [pool.year]
    );
    return this.mapToPool(result.rows[0]);
  }

  async addMembers(poolId: number, members: CreatePoolMemberDTO[]): Promise<PoolMember[]> {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      const results: PoolMember[] = [];
      for (const member of members) {
        const result = await client.query(
          `
          INSERT INTO pool_members (pool_id, ship_id, cb_before, cb_after)
          VALUES ($1, $2, $3, $4)
          RETURNING *
        `,
          [poolId, member.shipId, member.cbBefore, member.cbAfter]
        );
        results.push(this.mapToPoolMember(result.rows[0]));
      }

      await client.query('COMMIT');
      return results;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findPoolMembers(poolId: number): Promise<PoolMember[]> {
    const result = await query(
      'SELECT * FROM pool_members WHERE pool_id = $1 ORDER BY cb_before DESC',
      [poolId]
    );
    return result.rows.map(this.mapToPoolMember);
  }

  private mapToPool(row: any): Pool {
    return {
      id: row.id,
      year: row.year,
      createdAt: new Date(row.created_at),
    };
  }

  private mapToPoolMember(row: any): PoolMember {
    return {
      id: row.id,
      poolId: row.pool_id,
      shipId: row.ship_id,
      cbBefore: parseFloat(row.cb_before),
      cbAfter: parseFloat(row.cb_after),
      createdAt: new Date(row.created_at),
    };
  }
}
