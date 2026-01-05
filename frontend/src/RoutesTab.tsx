import React, { useState, useEffect } from 'react';
import { Route } from './core/domain/types';
import { RouteService } from './adapters/infrastructure/RouteService';

const routeService = new RouteService();

const RoutesTab: React.FC = () => {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    vesselType: '',
    fuelType: '',
    year: '',
  });

  const loadRoutes = async () => {
    try {
      setLoading(true);
      setError(null);
      const filterParams: any = {};
      if (filters.vesselType) filterParams.vesselType = filters.vesselType;
      if (filters.fuelType) filterParams.fuelType = filters.fuelType;
      if (filters.year) filterParams.year = parseInt(filters.year);

      const data = await routeService.getRoutes(filterParams);
      setRoutes(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load routes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoutes();
  }, []);

  const handleSetBaseline = async (routeId: string) => {
    try {
      setLoading(true);
      await routeService.setBaseline(routeId);
      await loadRoutes(); // Reload to see updated baseline
      alert(`Route ${routeId} set as baseline`);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = () => {
    loadRoutes();
  };

  const handleClearFilters = () => {
    setFilters({ vesselType: '', fuelType: '', year: '' });
    setTimeout(() => loadRoutes(), 0);
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Routes</h2>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vessel Type
            </label>
            <select
              value={filters.vesselType}
              onChange={(e) => handleFilterChange('vesselType', e.target.value)}
              className="input-field"
            >
              <option value="">All</option>
              <option value="Container">Container</option>
              <option value="BulkCarrier">Bulk Carrier</option>
              <option value="Tanker">Tanker</option>
              <option value="RoRo">RoRo</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fuel Type
            </label>
            <select
              value={filters.fuelType}
              onChange={(e) => handleFilterChange('fuelType', e.target.value)}
              className="input-field"
            >
              <option value="">All</option>
              <option value="HFO">HFO</option>
              <option value="LNG">LNG</option>
              <option value="MGO">MGO</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Year
            </label>
            <select
              value={filters.year}
              onChange={(e) => handleFilterChange('year', e.target.value)}
              className="input-field"
            >
              <option value="">All</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>

          <div className="flex items-end space-x-2">
            <button onClick={handleApplyFilters} className="btn-primary">
              Apply
            </button>
            <button onClick={handleClearFilters} className="btn-secondary">
              Clear
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-2 text-gray-600">Loading routes...</p>
          </div>
        )}

        {/* Routes Table */}
        {!loading && routes.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="table-header">
                  <th className="px-6 py-3 text-left">Route ID</th>
                  <th className="px-6 py-3 text-left">Vessel Type</th>
                  <th className="px-6 py-3 text-left">Fuel Type</th>
                  <th className="px-6 py-3 text-left">Year</th>
                  <th className="px-6 py-3 text-right">GHG Intensity</th>
                  <th className="px-6 py-3 text-right">Fuel Consumption</th>
                  <th className="px-6 py-3 text-right">Distance</th>
                  <th className="px-6 py-3 text-right">Total Emissions</th>
                  <th className="px-6 py-3 text-center">Baseline</th>
                  <th className="px-6 py-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {routes.map((route) => (
                  <tr key={route.id} className="hover:bg-gray-50">
                    <td className="table-cell font-medium">{route.routeId}</td>
                    <td className="table-cell">{route.vesselType}</td>
                    <td className="table-cell">{route.fuelType}</td>
                    <td className="table-cell">{route.year}</td>
                    <td className="table-cell text-right">
                      {route.ghgIntensity.toFixed(2)} gCO₂e/MJ
                    </td>
                    <td className="table-cell text-right">
                      {route.fuelConsumption.toFixed(0)} t
                    </td>
                    <td className="table-cell text-right">
                      {route.distance.toFixed(0)} km
                    </td>
                    <td className="table-cell text-right">
                      {route.totalEmissions.toFixed(0)} t
                    </td>
                    <td className="table-cell text-center">
                      {route.isBaseline && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          ✓ Baseline
                        </span>
                      )}
                    </td>
                    <td className="table-cell text-center">
                      {!route.isBaseline && (
                        <button
                          onClick={() => handleSetBaseline(route.routeId)}
                          disabled={loading}
                          className="text-primary-600 hover:text-primary-800 text-sm font-medium disabled:opacity-50"
                        >
                          Set as Baseline
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && routes.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No routes found
          </div>
        )}
      </div>
    </div>
  );
};

export default RoutesTab;
