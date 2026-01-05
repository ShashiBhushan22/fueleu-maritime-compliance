import { IRouteRepository } from '../ports/IRouteRepository';
import { RouteEntity } from '../domain/Route';
import { ComplianceBalanceEntity } from '../domain/ComplianceBalance';

export interface ComparisonResult {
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

export class ComputeComparisonUseCase {
  constructor(private routeRepository: IRouteRepository) {}

  async execute(): Promise<ComparisonResult> {
    const baseline = await this.routeRepository.findBaseline();
    if (!baseline) {
      throw new Error('No baseline route set');
    }

    const baselineEntity = new RouteEntity(baseline);
    const allRoutes = await this.routeRepository.findAll();
    const targetIntensity = ComplianceBalanceEntity.TARGET_INTENSITY_2025;

    const comparisons = allRoutes
      .filter((route) => route.routeId !== baseline.routeId)
      .map((route) => {
        const routeEntity = new RouteEntity(route);
        // percentDiff = ((comparison / baseline) - 1) × 100
        const percentDiff =
          ((routeEntity.ghgIntensity / baselineEntity.ghgIntensity) - 1) * 100;
        // Compliant if ghgIntensity <= target
        const compliant = routeEntity.ghgIntensity <= targetIntensity;

        return {
          routeId: routeEntity.routeId,
          vesselType: routeEntity.vesselType,
          fuelType: routeEntity.fuelType,
          year: routeEntity.year,
          ghgIntensity: routeEntity.ghgIntensity,
          percentDiff: parseFloat(percentDiff.toFixed(2)),
          compliant,
        };
      });

    return {
      baseline: {
        routeId: baselineEntity.routeId,
        ghgIntensity: baselineEntity.ghgIntensity,
        vesselType: baselineEntity.vesselType,
        fuelType: baselineEntity.fuelType,
        year: baselineEntity.year,
      },
      comparisons,
      targetIntensity,
    };
  }
}
