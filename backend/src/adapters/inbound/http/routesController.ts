import { Request, Response, Router } from 'express';
import { PostgresRouteRepository } from '../../outbound/postgres/PostgresRouteRepository';
import { GetRoutesUseCase } from '../../../core/application/GetRoutesUseCase';
import { SetBaselineUseCase } from '../../../core/application/SetBaselineUseCase';
import { ComputeComparisonUseCase } from '../../../core/application/ComputeComparisonUseCase';

export function createRoutesRouter(): Router {
  const router = Router();
  const routeRepository = new PostgresRouteRepository();

  // GET /routes - Get all routes with optional filters
  router.get('/', async (req: Request, res: Response) => {
    try {
      const filters: any = {};
      if (req.query.vesselType) filters.vesselType = req.query.vesselType as string;
      if (req.query.fuelType) filters.fuelType = req.query.fuelType as string;
      if (req.query.year) filters.year = parseInt(req.query.year as string);

      const useCase = new GetRoutesUseCase(routeRepository);
      const routes = await useCase.execute(filters);

      res.json({
        success: true,
        data: routes.map((r) => r.toJSON()),
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // POST /routes/:routeId/baseline - Set a route as baseline
  router.post('/:routeId/baseline', async (req: Request, res: Response) => {
    try {
      const { routeId } = req.params;
      const useCase = new SetBaselineUseCase(routeRepository);
      const route = await useCase.execute(routeId);

      res.json({
        success: true,
        data: route.toJSON(),
        message: `Route ${routeId} set as baseline`,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  });

  // GET /routes/comparison - Get baseline vs comparison data
  router.get('/comparison', async (req: Request, res: Response) => {
    try {
      const useCase = new ComputeComparisonUseCase(routeRepository);
      const comparison = await useCase.execute();

      res.json({
        success: true,
        data: comparison,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  });

  return router;
}
