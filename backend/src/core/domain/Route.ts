export interface Route {
  id: number;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number; // gCO₂e/MJ
  fuelConsumption: number; // tonnes
  distance: number; // km
  totalEmissions: number; // tonnes
  isBaseline: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateRouteDTO = Omit<Route, 'id' | 'createdAt' | 'updatedAt'>;

export class RouteEntity {
  constructor(private route: Route) {}

  get id(): number {
    return this.route.id;
  }

  get routeId(): string {
    return this.route.routeId;
  }

  get vesselType(): string {
    return this.route.vesselType;
  }

  get fuelType(): string {
    return this.route.fuelType;
  }

  get year(): number {
    return this.route.year;
  }

  get ghgIntensity(): number {
    return this.route.ghgIntensity;
  }

  get fuelConsumption(): number {
    return this.route.fuelConsumption;
  }

  get distance(): number {
    return this.route.distance;
  }

  get totalEmissions(): number {
    return this.route.totalEmissions;
  }

  get isBaseline(): boolean {
    return this.route.isBaseline;
  }

  // Calculate energy in scope (MJ)
  calculateEnergyInScope(): number {
    // Energy in scope = fuelConsumption × 41,000 MJ/t
    return this.route.fuelConsumption * 41000;
  }

  setAsBaseline(): RouteEntity {
    return new RouteEntity({ ...this.route, isBaseline: true });
  }

  toJSON(): Route {
    return { ...this.route };
  }
}
