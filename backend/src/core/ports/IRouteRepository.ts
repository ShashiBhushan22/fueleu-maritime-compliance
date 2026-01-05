import { Route, CreateRouteDTO } from '../domain/Route';

export interface IRouteRepository {
  findAll(filters?: {
    vesselType?: string;
    fuelType?: string;
    year?: number;
  }): Promise<Route[]>;
  findById(id: number): Promise<Route | null>;
  findByRouteId(routeId: string): Promise<Route | null>;
  findBaseline(): Promise<Route | null>;
  create(route: CreateRouteDTO): Promise<Route>;
  update(id: number, data: Partial<Route>): Promise<Route>;
  setBaseline(routeId: string): Promise<Route>;
  clearAllBaselines(): Promise<void>;
}
