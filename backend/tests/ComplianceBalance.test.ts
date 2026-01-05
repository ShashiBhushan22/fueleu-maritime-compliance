import { ComplianceBalanceEntity } from '../../src/core/domain/ComplianceBalance';

describe('ComplianceBalanceEntity', () => {
  describe('calculateCB', () => {
    it('should calculate positive CB when actual < target', () => {
      const targetIntensity = 89.3368;
      const actualIntensity = 88.0;
      const energyInScope = 196800000; // 4800t * 41,000 MJ/t

      const cb = ComplianceBalanceEntity.calculateCB(
        targetIntensity,
        actualIntensity,
        energyInScope
      );

      expect(cb).toBeGreaterThan(0);
      expect(cb).toBeCloseTo(263036544, 0);
    });

    it('should calculate negative CB when actual > target', () => {
      const targetIntensity = 89.3368;
      const actualIntensity = 93.5;
      const energyInScope = 209100000; // 5100t * 41,000 MJ/t

      const cb = ComplianceBalanceEntity.calculateCB(
        targetIntensity,
        actualIntensity,
        energyInScope
      );

      expect(cb).toBeLessThan(0);
    });

    it('should calculate zero CB when actual = target', () => {
      const targetIntensity = 89.3368;
      const actualIntensity = 89.3368;
      const energyInScope = 200000000;

      const cb = ComplianceBalanceEntity.calculateCB(
        targetIntensity,
        actualIntensity,
        energyInScope
      );

      expect(cb).toBe(0);
    });
  });

  describe('isSurplus', () => {
    it('should return true for positive CB', () => {
      const cb = new ComplianceBalanceEntity({
        id: 1,
        shipId: 'R001',
        year: 2024,
        cbGco2eq: 1000,
        targetIntensity: 89.3368,
        actualIntensity: 88.0,
        energyInScope: 200000000,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(cb.isSurplus()).toBe(true);
    });

    it('should return false for negative CB', () => {
      const cb = new ComplianceBalanceEntity({
        id: 1,
        shipId: 'R001',
        year: 2024,
        cbGco2eq: -1000,
        targetIntensity: 89.3368,
        actualIntensity: 93.0,
        energyInScope: 200000000,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(cb.isSurplus()).toBe(false);
    });
  });

  describe('isCompliant', () => {
    it('should return true when CB >= 0', () => {
      const cb = new ComplianceBalanceEntity({
        id: 1,
        shipId: 'R001',
        year: 2024,
        cbGco2eq: 0,
        targetIntensity: 89.3368,
        actualIntensity: 89.3368,
        energyInScope: 200000000,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(cb.isCompliant()).toBe(true);
    });

    it('should return false when CB < 0', () => {
      const cb = new ComplianceBalanceEntity({
        id: 1,
        shipId: 'R001',
        year: 2024,
        cbGco2eq: -100,
        targetIntensity: 89.3368,
        actualIntensity: 93.0,
        energyInScope: 200000000,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      expect(cb.isCompliant()).toBe(false);
    });
  });
});
