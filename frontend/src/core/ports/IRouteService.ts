import { Route, ComparisonData } from '../domain/types';

export interface IRouteService {
  getRoutes(filters?: {
    vesselType?: string;
    fuelType?: string;
    year?: number;
  }): Promise<Route[]>;
  setBaseline(routeId: string): Promise<Route>;
  getComparison(): Promise<ComparisonData>;
}
