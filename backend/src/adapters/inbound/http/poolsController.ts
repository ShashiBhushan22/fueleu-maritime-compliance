import { Request, Response, Router } from 'express';
import { PostgresPoolRepository } from '../../outbound/postgres/PostgresPoolRepository';
import { PostgresComplianceRepository } from '../../outbound/postgres/PostgresComplianceRepository';
import { CreatePoolUseCase } from '../../../core/application/CreatePoolUseCase';

export function createPoolsRouter(): Router {
  const router = Router();
  const poolRepository = new PostgresPoolRepository();
  const complianceRepository = new PostgresComplianceRepository();

  // POST /pools - Create a new pool
  router.post('/', async (req: Request, res: Response) => {
    try {
      const { year, members } = req.body;

      if (!year || !members || !Array.isArray(members)) {
        return res.status(400).json({
          success: false,
          error: 'year and members array are required',
        });
      }

      // Validate members structure
      for (const member of members) {
        if (!member.shipId || member.cb === undefined) {
          return res.status(400).json({
            success: false,
            error: 'Each member must have shipId and cb',
          });
        }
      }

      const useCase = new CreatePoolUseCase(poolRepository, complianceRepository);
      const result = await useCase.execute({ year, members });

      res.json({
        success: true,
        data: result,
        message: 'Pool created successfully',
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  });

  // GET /pools/:id - Get pool by ID
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const poolId = parseInt(req.params.id);
      const result = await poolRepository.findById(poolId);

      if (!result) {
        return res.status(404).json({
          success: false,
          error: `Pool ${poolId} not found`,
        });
      }

      const totalCBBefore = result.members.reduce((sum, m) => sum + m.cbBefore, 0);
      const totalCBAfter = result.members.reduce((sum, m) => sum + m.cbAfter, 0);

      res.json({
        success: true,
        data: {
          pool: result.pool,
          members: result.members,
          summary: {
            totalCBBefore,
            totalCBAfter,
            memberCount: result.members.length,
          },
        },
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  // GET /pools - Get pools by year
  router.get('/', async (req: Request, res: Response) => {
    try {
      const { year } = req.query;

      if (!year) {
        return res.status(400).json({
          success: false,
          error: 'year is required',
        });
      }

      const pools = await poolRepository.findByYear(parseInt(year as string));

      res.json({
        success: true,
        data: pools,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  });

  return router;
}
