export interface Route {
  id: number;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline: boolean;
}

export interface ComparisonData {
  baseline: {
    routeId: string;
    ghgIntensity: number;
    vesselType: string;
    fuelType: string;
    year: number;
  };
  comparisons: {
    routeId: string;
    vesselType: string;
    fuelType: string;
    year: number;
    ghgIntensity: number;
    percentDiff: number;
    compliant: boolean;
  }[];
  targetIntensity: number;
}

export interface ComplianceBalance {
  shipId: string;
  year: number;
  cbOriginal: number;
  bankedApplied: number;
  adjustedCB: number;
}

export interface BankEntry {
  id: number;
  shipId: string;
  year: number;
  amountGco2eq: number;
  bankedAt: Date;
  appliedAmount: number;
  remainingAmount: number;
}

export interface Pool {
  poolId: number;
  year: number;
  members: PoolMember[];
  totalCBBefore: number;
  totalCBAfter: number;
}

export interface PoolMember {
  shipId: string;
  cbBefore: number;
  cbAfter: number;
}
