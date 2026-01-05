import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { createRoutesRouter } from '../../adapters/inbound/http/routesController';
import { createComplianceRouter } from '../../adapters/inbound/http/complianceController';
import { createBankingRouter } from '../../adapters/inbound/http/bankingController';
import { createPoolsRouter } from '../../adapters/inbound/http/poolsController';

export function createApp(): Express {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Request logging
  app.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });

  // Health check
  app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API Routes
  app.use('/api/routes', createRoutesRouter());
  app.use('/api/compliance', createComplianceRouter());
  app.use('/api/banking', createBankingRouter());
  app.use('/api/pools', createPoolsRouter());

  // 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      error: 'Route not found',
    });
  });

  // Error handler
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error('Error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Internal server error',
    });
  });

  return app;
}
