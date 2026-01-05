import { IPoolService } from '../../core/ports/IPoolService';
import { Pool } from '../../core/domain/types';
import { apiClient } from './apiClient';

export class PoolService implements IPoolService {
  async createPool(
    year: number,
    members: { shipId: string; cb: number }[]
  ): Promise<Pool> {
    const response = await apiClient.post('/pools', {
      year,
      members,
    });
    return response.data.data;
  }

  async getPool(poolId: number): Promise<Pool> {
    const response = await apiClient.get(`/pools/${poolId}`);
    return response.data.data;
  }

  async getPoolsByYear(year: number): Promise<Pool[]> {
    const response = await apiClient.get('/pools', {
      params: { year },
    });
    return response.data.data;
  }
}
