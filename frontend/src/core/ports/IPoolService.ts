import { Pool, PoolMember } from '../domain/types';

export interface IPoolService {
  createPool(
    year: number,
    members: { shipId: string; cb: number }[]
  ): Promise<Pool>;
  getPool(poolId: number): Promise<Pool>;
  getPoolsByYear(year: number): Promise<Pool[]>;
}
