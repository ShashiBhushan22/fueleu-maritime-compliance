import { Pool, PoolMember, CreatePoolDTO, CreatePoolMemberDTO } from '../domain/Pool';

export interface IPoolRepository {
  findById(id: number): Promise<{ pool: Pool; members: PoolMember[] } | null>;
  findByYear(year: number): Promise<Pool[]>;
  createPool(pool: CreatePoolDTO): Promise<Pool>;
  addMembers(poolId: number, members: CreatePoolMemberDTO[]): Promise<PoolMember[]>;
  findPoolMembers(poolId: number): Promise<PoolMember[]>;
}
