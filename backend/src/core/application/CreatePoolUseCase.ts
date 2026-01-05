import { IPoolRepository } from '../ports/IPoolRepository';
import { IComplianceRepository } from '../ports/IComplianceRepository';
import { PoolEntity } from '../domain/Pool';

export interface CreatePoolInput {
  year: number;
  members: {
    shipId: string;
    cb: number;
  }[];
}

export interface CreatePoolResult {
  poolId: number;
  year: number;
  members: {
    shipId: string;
    cbBefore: number;
    cbAfter: number;
  }[];
  totalCBBefore: number;
  totalCBAfter: number;
}

export class CreatePoolUseCase {
  constructor(
    private poolRepository: IPoolRepository,
    private complianceRepository: IComplianceRepository
  ) {}

  async execute(input: CreatePoolInput): Promise<CreatePoolResult> {
    // Validate we have at least 2 members
    if (input.members.length < 2) {
      throw new Error('Pool must have at least 2 members');
    }

    // Allocate CB using greedy algorithm
    const allocation = PoolEntity.allocatePoolCB(input.members);

    // Validate pool rules
    const validation = PoolEntity.validatePoolRules(allocation);
    if (!validation.valid) {
      throw new Error(`Pool validation failed: ${validation.errors.join(', ')}`);
    }

    // Create pool
    const pool = await this.poolRepository.createPool({
      year: input.year,
    });

    // Add members
    const memberDTOs = allocation.map((member) => ({
      poolId: pool.id,
      shipId: member.shipId,
      cbBefore: member.cbBefore,
      cbAfter: member.cbAfter,
    }));

    await this.poolRepository.addMembers(pool.id, memberDTOs);

    // Update compliance balances
    for (const member of allocation) {
      const cb = await this.complianceRepository.findByShipAndYear(member.shipId, input.year);
      if (cb) {
        await this.complianceRepository.update(cb.id, {
          cbGco2eq: member.cbAfter,
        });
      }
    }

    const totalCBBefore = allocation.reduce((sum, m) => sum + m.cbBefore, 0);
    const totalCBAfter = allocation.reduce((sum, m) => sum + m.cbAfter, 0);

    return {
      poolId: pool.id,
      year: input.year,
      members: allocation,
      totalCBBefore,
      totalCBAfter,
    };
  }
}
