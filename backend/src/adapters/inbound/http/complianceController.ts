import { Request, Response, Router } from 'express';
import { PostgresComplianceRepository } from '../../outbound/postgres/PostgresComplianceRepository';
import { PostgresBankingRepository } from '../../outbound/postgres/PostgresBankingRepository';
import { ComputeCBUseCase } from '../../../core/application/ComputeCBUseCase';
import { GetAdjustedCBUseCase } from '../../../core/application/GetAdjustedCBUseCase';

export function createComplianceRouter(): Router {
  const router = Router();
  const complianceRepository = new PostgresComplianceRepository();
  const bankingRepository = new PostgresBankingRepository();

  // GET /compliance/cb - Get compliance balance for a ship and year
  router.get('/cb', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        return res.status(400).json({
          success: false,
          error: 'shipId and year are required',
        });
      }

      const cb = await complianceRepository.findByShipAndYear(
        shipId as string,
        parseInt(year as string)
      );

      if (!cb) {
        return res.status(404).json({
          success: false,
          error: `No compliance balance found for ship ${shipId} in year ${year}`,
        });
      }

      res.json({
        success: true,
        data: cb,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // POST /compliance/cb - Compute and store compliance balance
  router.post('/cb', async (req: Request, res: Response) => {
    try {
      const { shipId, year, actualIntensity, energyInScope, targetIntensity } = req.body;

      if (!shipId || !year || actualIntensity === undefined || !energyInScope) {
        return res.status(400).json({
          success: false,
          error: 'shipId, year, actualIntensity, and energyInScope are required',
        });
      }

      const useCase = new ComputeCBUseCase(complianceRepository);
      const cb = await useCase.execute({
        shipId,
        year,
        actualIntensity,
        energyInScope,
        targetIntensity,
      });

      res.json({
        success: true,
        data: cb.toJSON(),
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  });

  // GET /compliance/adjusted-cb - Get adjusted CB (after banking)
  router.get('/adjusted-cb', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        return res.status(400).json({
          success: false,
          error: 'shipId and year are required',
        });
      }

      const useCase = new GetAdjustedCBUseCase(complianceRepository, bankingRepository);
      const result = await useCase.execute(shipId as string, parseInt(year as string));

      res.json({
        success: true,
        data: result,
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
