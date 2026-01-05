import { Request, Response, Router } from 'express';
import { PostgresBankingRepository } from '../../outbound/postgres/PostgresBankingRepository';
import { PostgresComplianceRepository } from '../../outbound/postgres/PostgresComplianceRepository';
import { BankSurplusUseCase } from '../../../core/application/BankSurplusUseCase';
import { ApplyBankedUseCase } from '../../../core/application/ApplyBankedUseCase';

export function createBankingRouter(): Router {
  const router = Router();
  const bankingRepository = new PostgresBankingRepository();
  const complianceRepository = new PostgresComplianceRepository();

  // GET /banking/records - Get banking records for a ship
  router.get('/records', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        return res.status(400).json({
          success: false,
          error: 'shipId and year are required',
        });
      }

      const records = await bankingRepository.findByShipAndYear(
        shipId as string,
        parseInt(year as string)
      );

      const totalBanked = await bankingRepository.getTotalBanked(shipId as string);
      const totalRemaining = await bankingRepository.getTotalRemaining(shipId as string);

      res.json({
        success: true,
        data: {
          records,
          summary: {
            totalBanked,
            totalRemaining,
            totalApplied: totalBanked - totalRemaining,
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

  // POST /banking/bank - Bank positive CB
  router.post('/bank', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.body;

      if (!shipId || !year) {
        return res.status(400).json({
          success: false,
          error: 'shipId and year are required',
        });
      }

      const useCase = new BankSurplusUseCase(bankingRepository, complianceRepository);
      const bankEntry = await useCase.execute({ shipId, year });

      res.json({
        success: true,
        data: bankEntry.toJSON(),
        message: `Successfully banked ${bankEntry.amountGco2eq} gCO₂eq`,
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  });

  // POST /banking/apply - Apply banked surplus to deficit
  router.post('/apply', async (req: Request, res: Response) => {
    try {
      const { shipId, year, amount } = req.body;

      if (!shipId || !year || amount === undefined) {
        return res.status(400).json({
          success: false,
          error: 'shipId, year, and amount are required',
        });
      }

      const useCase = new ApplyBankedUseCase(bankingRepository, complianceRepository);
      const result = await useCase.execute({ shipId, year, amount });

      res.json({
        success: true,
        data: result,
        message: `Successfully applied ${amount} gCO₂eq`,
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
