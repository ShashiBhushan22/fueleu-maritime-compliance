import { IRouteRepository } from '../ports/IRouteRepository';
import { RouteEntity } from '../domain/Route';

export class SetBaselineUseCase {
  constructor(private routeRepository: IRouteRepository) {}

  async execute(routeId: string): Promise<RouteEntity> {
    const route = await this.routeRepository.findByRouteId(routeId);
    if (!route) {
      throw new Error(`Route ${routeId} not found`);
    }

    // Clear all existing baselines first
    await this.routeRepository.clearAllBaselines();

    // Set the new baseline
    const updatedRoute = await this.routeRepository.setBaseline(routeId);
    return new RouteEntity(updatedRoute);
  }
}
