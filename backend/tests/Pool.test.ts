import { PoolEntity } from '../../src/core/domain/Pool';

describe('PoolEntity', () => {
  describe('validatePoolRules', () => {
    it('should validate a valid pool', () => {
      const members = [
        { shipId: 'R001', cbBefore: 1000, cbAfter: 500 },
        { shipId: 'R002', cbBefore: -500, cbAfter: 0 },
      ];

      const validation = PoolEntity.validatePoolRules(members);
      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should reject pool with negative total CB', () => {
      const members = [
        { shipId: 'R001', cbBefore: -1000, cbAfter: -500 },
        { shipId: 'R002', cbBefore: -500, cbAfter: -500 },
      ];

      const validation = PoolEntity.validatePoolRules(members);
      expect(validation.valid).toBe(false);
      expect(validation.errors.some((e) => e.includes('Total CB before'))).toBe(true);
    });

    it('should reject deficit ship exiting worse', () => {
      const members = [
        { shipId: 'R001', cbBefore: 1000, cbAfter: 1000 },
        { shipId: 'R002', cbBefore: -500, cbAfter: -600 }, // Worse!
      ];

      const validation = PoolEntity.validatePoolRules(members);
      expect(validation.valid).toBe(false);
      expect(validation.errors.some((e) => e.includes('cannot exit worse'))).toBe(true);
    });

    it('should reject surplus ship exiting negative', () => {
      const members = [
        { shipId: 'R001', cbBefore: 1000, cbAfter: -100 }, // Negative!
        { shipId: 'R002', cbBefore: -500, cbAfter: 400 },
      ];

      const validation = PoolEntity.validatePoolRules(members);
      expect(validation.valid).toBe(false);
      expect(validation.errors.some((e) => e.includes('cannot exit negative'))).toBe(true);
    });

    it('should validate CB conservation', () => {
      const members = [
        { shipId: 'R001', cbBefore: 1000, cbAfter: 600 },
        { shipId: 'R002', cbBefore: -500, cbAfter: -100 },
      ];

      const validation = PoolEntity.validatePoolRules(members);
      expect(validation.valid).toBe(true);
    });
  });

  describe('allocatePoolCB', () => {
    it('should allocate surplus to deficit using greedy algorithm', () => {
      const members = [
        { shipId: 'R001', cb: 1000 },
        { shipId: 'R002', cb: -500 },
      ];

      const result = PoolEntity.allocatePoolCB(members);

      expect(result).toHaveLength(2);
      expect(result[0].cbBefore).toBe(1000);
      expect(result[0].cbAfter).toBe(500);
      expect(result[1].cbBefore).toBe(-500);
      expect(result[1].cbAfter).toBe(0);
    });

    it('should handle multiple surplus and deficit ships', () => {
      const members = [
        { shipId: 'R001', cb: 1000 },
        { shipId: 'R002', cb: 500 },
        { shipId: 'R003', cb: -300 },
        { shipId: 'R004', cb: -400 },
      ];

      const result = PoolEntity.allocatePoolCB(members);

      const totalBefore = result.reduce((sum, m) => sum + m.cbBefore, 0);
      const totalAfter = result.reduce((sum, m) => sum + m.cbAfter, 0);

      expect(totalBefore).toBe(totalAfter); // Conservation
      expect(result.every((m) => m.cbAfter >= m.cbBefore || m.cbBefore > 0)).toBe(true);
    });

    it('should not make surplus ships negative', () => {
      const members = [
        { shipId: 'R001', cb: 300 },
        { shipId: 'R002', cb: -500 },
      ];

      const result = PoolEntity.allocatePoolCB(members);

      // Surplus ship should not go negative
      expect(result[0].cbAfter).toBeGreaterThanOrEqual(0);
    });
  });
});
