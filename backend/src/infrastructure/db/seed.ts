import { query } from './pool';

export async function seedDatabase() {
  console.log('Seeding database...');

  // Seed the 5 routes from the specification
  const routes = [
    {
      routeId: 'R001',
      vesselType: 'Container',
      fuelType: 'HFO',
      year: 2024,
      ghgIntensity: 91.0,
      fuelConsumption: 5000,
      distance: 12000,
      totalEmissions: 4500,
      isBaseline: true, // Set R001 as baseline
    },
    {
      routeId: 'R002',
      vesselType: 'BulkCarrier',
      fuelType: 'LNG',
      year: 2024,
      ghgIntensity: 88.0,
      fuelConsumption: 4800,
      distance: 11500,
      totalEmissions: 4200,
      isBaseline: false,
    },
    {
      routeId: 'R003',
      vesselType: 'Tanker',
      fuelType: 'MGO',
      year: 2024,
      ghgIntensity: 93.5,
      fuelConsumption: 5100,
      distance: 12500,
      totalEmissions: 4700,
      isBaseline: false,
    },
    {
      routeId: 'R004',
      vesselType: 'RoRo',
      fuelType: 'HFO',
      year: 2025,
      ghgIntensity: 89.2,
      fuelConsumption: 4900,
      distance: 11800,
      totalEmissions: 4300,
      isBaseline: false,
    },
    {
      routeId: 'R005',
      vesselType: 'Container',
      fuelType: 'LNG',
      year: 2025,
      ghgIntensity: 90.5,
      fuelConsumption: 4950,
      distance: 11900,
      totalEmissions: 4400,
      isBaseline: false,
    },
  ];

  for (const route of routes) {
    await query(
      `
      INSERT INTO routes (
        route_id, vessel_type, fuel_type, year, ghg_intensity,
        fuel_consumption, distance, total_emissions, is_baseline
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (route_id) DO NOTHING
    `,
      [
        route.routeId,
        route.vesselType,
        route.fuelType,
        route.year,
        route.ghgIntensity,
        route.fuelConsumption,
        route.distance,
        route.totalEmissions,
        route.isBaseline,
      ]
    );
  }

  // Seed sample compliance balances for each route
  const targetIntensity = 89.3368; // 2025 target

  for (const route of routes) {
    const energyInScope = route.fuelConsumption * 41000; // MJ
    const cb = (targetIntensity - route.ghgIntensity) * energyInScope;

    await query(
      `
      INSERT INTO ship_compliance (
        ship_id, year, cb_gco2eq, target_intensity, actual_intensity, energy_in_scope
      ) VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (ship_id, year) DO NOTHING
    `,
      [route.routeId, route.year, cb, targetIntensity, route.ghgIntensity, energyInScope]
    );
  }

  console.log('Database seeded successfully!');
}

// Run seed if executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}
