import { IRouteRepository } from '../ports/IRouteRepository';
import { RouteEntity } from '../domain/Route';

export class GetRoutesUseCase {
  constructor(private routeRepository: IRouteRepository) {}

  async execute(filters?: {
    vesselType?: string;
    fuelType?: string;
    year?: number;
  }): Promise<RouteEntity[]> {
    const routes = await this.routeRepository.findAll(filters);
    return routes.map((route) => new RouteEntity(route));
  }
}
