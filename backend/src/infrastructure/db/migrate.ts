import { query } from './pool';

export async function runMigrations() {
  console.log('Running database migrations...');

  // Create routes table
  await query(`
    CREATE TABLE IF NOT EXISTS routes (
      id SERIAL PRIMARY KEY,
      route_id VARCHAR(50) UNIQUE NOT NULL,
      vessel_type VARCHAR(100) NOT NULL,
      fuel_type VARCHAR(100) NOT NULL,
      year INTEGER NOT NULL,
      ghg_intensity DECIMAL(10, 4) NOT NULL,
      fuel_consumption DECIMAL(10, 2) NOT NULL,
      distance DECIMAL(10, 2) NOT NULL,
      total_emissions DECIMAL(10, 2) NOT NULL,
      is_baseline BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create ship_compliance table
  await query(`
    CREATE TABLE IF NOT EXISTS ship_compliance (
      id SERIAL PRIMARY KEY,
      ship_id VARCHAR(100) NOT NULL,
      year INTEGER NOT NULL,
      cb_gco2eq DECIMAL(15, 2) NOT NULL,
      target_intensity DECIMAL(10, 4) NOT NULL,
      actual_intensity DECIMAL(10, 4) NOT NULL,
      energy_in_scope DECIMAL(15, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(ship_id, year)
    );
  `);

  // Create bank_entries table
  await query(`
    CREATE TABLE IF NOT EXISTS bank_entries (
      id SERIAL PRIMARY KEY,
      ship_id VARCHAR(100) NOT NULL,
      year INTEGER NOT NULL,
      amount_gco2eq DECIMAL(15, 2) NOT NULL,
      banked_at TIMESTAMP NOT NULL,
      applied_amount DECIMAL(15, 2) DEFAULT 0,
      remaining_amount DECIMAL(15, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create pools table
  await query(`
    CREATE TABLE IF NOT EXISTS pools (
      id SERIAL PRIMARY KEY,
      year INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create pool_members table
  await query(`
    CREATE TABLE IF NOT EXISTS pool_members (
      id SERIAL PRIMARY KEY,
      pool_id INTEGER NOT NULL REFERENCES pools(id) ON DELETE CASCADE,
      ship_id VARCHAR(100) NOT NULL,
      cb_before DECIMAL(15, 2) NOT NULL,
      cb_after DECIMAL(15, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create indexes
  await query('CREATE INDEX IF NOT EXISTS idx_routes_year ON routes(year);');
  await query('CREATE INDEX IF NOT EXISTS idx_routes_vessel_type ON routes(vessel_type);');
  await query('CREATE INDEX IF NOT EXISTS idx_routes_fuel_type ON routes(fuel_type);');
  await query('CREATE INDEX IF NOT EXISTS idx_routes_baseline ON routes(is_baseline);');
  await query('CREATE INDEX IF NOT EXISTS idx_compliance_ship_year ON ship_compliance(ship_id, year);');
  await query('CREATE INDEX IF NOT EXISTS idx_bank_ship ON bank_entries(ship_id);');
  await query('CREATE INDEX IF NOT EXISTS idx_pool_year ON pools(year);');
  await query('CREATE INDEX IF NOT EXISTS idx_pool_members_pool ON pool_members(pool_id);');

  console.log('Migrations completed successfully!');
}

// Run migrations if executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log('Database initialized');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}
