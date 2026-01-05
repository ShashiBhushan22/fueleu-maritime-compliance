import * as dotenv from 'dotenv';
import { createApp } from './infrastructure/server/app';
import { runMigrations } from './infrastructure/db/migrate';
import { seedDatabase } from './infrastructure/db/seed';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    console.log('🚀 Starting FuelEU Maritime Compliance Backend...');

    // Run migrations
    console.log('📊 Running database migrations...');
    await runMigrations();

    // Seed database
    console.log('🌱 Seeding database...');
    await seedDatabase();

    // Create Express app
    const app = createApp();

    // Start server
    app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🔗 API: http://localhost:${PORT}/api`);
      console.log(`💓 Health: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
