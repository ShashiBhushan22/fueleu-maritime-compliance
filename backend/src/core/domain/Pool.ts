export interface Pool {
  id: number;
  year: number;
  createdAt: Date;
}

export interface PoolMember {
  id: number;
  poolId: number;
  shipId: string;
  cbBefore: number; // CB before pooling
  cbAfter: number; // CB after pooling
  createdAt: Date;
}

export type CreatePoolDTO = Omit<Pool, 'id' | 'createdAt'>;
export type CreatePoolMemberDTO = Omit<PoolMember, 'id' | 'createdAt'>;

export class PoolEntity {
  constructor(
    private pool: Pool,
    private members: PoolMember[]
  ) {}

  get id(): number {
    return this.pool.id;
  }

  get year(): number {
    return this.pool.year;
  }

  get poolMembers(): PoolMember[] {
    return [...this.members];
  }

  // Calculate total CB before pooling
  getTotalCBBefore(): number {
    return this.members.reduce((sum, member) => sum + member.cbBefore, 0);
  }

  // Calculate total CB after pooling
  getTotalCBAfter(): number {
    return this.members.reduce((sum, member) => sum + member.cbAfter, 0);
  }

  // Validate pool rules
  static validatePoolRules(members: { shipId: string; cbBefore: number; cbAfter: number }[]): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // Rule 1: Sum of adjusted CB must be >= 0
    const totalCBBefore = members.reduce((sum, m) => sum + m.cbBefore, 0);
    const totalCBAfter = members.reduce((sum, m) => sum + m.cbAfter, 0);

    if (totalCBBefore < 0) {
      errors.push('Total CB before pooling must be >= 0');
    }

    // Rule 2: Deficit ship cannot exit worse
    for (const member of members) {
      if (member.cbBefore < 0 && member.cbAfter < member.cbBefore) {
        errors.push(`Deficit ship ${member.shipId} cannot exit worse than before`);
      }
    }

    // Rule 3: Surplus ship cannot exit negative
    for (const member of members) {
      if (member.cbBefore > 0 && member.cbAfter < 0) {
        errors.push(`Surplus ship ${member.shipId} cannot exit negative`);
      }
    }

    // Conservation of CB
    if (Math.abs(totalCBBefore - totalCBAfter) > 0.01) {
      errors.push('Total CB must be conserved (before = after)');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  // Greedy allocation algorithm
  static allocatePoolCB(members: { shipId: string; cb: number }[]): {
    shipId: string;
    cbBefore: number;
    cbAfter: number;
  }[] {
    // Sort members by CB descending (surplus first)
    const sorted = [...members].sort((a, b) => b.cb - a.cb);

    const result = sorted.map((m) => ({
      shipId: m.shipId,
      cbBefore: m.cb,
      cbAfter: m.cb,
    }));

    // Transfer surplus to deficits
    for (let i = 0; i < result.length; i++) {
      if (result[i].cbAfter > 0) {
        // Surplus ship
        for (let j = result.length - 1; j > i; j--) {
          if (result[j].cbAfter < 0) {
            // Deficit ship
            const transfer = Math.min(result[i].cbAfter, -result[j].cbAfter);
            result[i].cbAfter -= transfer;
            result[j].cbAfter += transfer;

            if (result[i].cbAfter === 0) break;
          }
        }
      }
    }

    return result;
  }

  toJSON() {
    return {
      pool: { ...this.pool },
      members: [...this.members],
    };
  }
}
