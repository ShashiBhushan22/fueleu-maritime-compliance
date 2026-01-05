import React, { useState, useEffect } from 'react';
import { ComparisonData } from './core/domain/types';
import { RouteService } from './adapters/infrastructure/RouteService';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const routeService = new RouteService();

const CompareTab: React.FC = () => {
  const [comparison, setComparison] = useState<ComparisonData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadComparison = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await routeService.getComparison();
      setComparison(data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to load comparison');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComparison();
  }, []);

  if (loading) {
    return (
      <div className="card">
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          <p className="mt-2 text-gray-600">Loading comparison data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  if (!comparison) {
    return (
      <div className="card">
        <p className="text-gray-500">No comparison data available</p>
      </div>
    );
  }

  // Prepare chart data
  const chartData = [
    {
      name: `${comparison.baseline.routeId} (Baseline)`,
      intensity: comparison.baseline.ghgIntensity,
      fill: '#10b981',
    },
    ...comparison.comparisons.map((c) => ({
      name: c.routeId,
      intensity: c.ghgIntensity,
      fill: c.compliant ? '#3b82f6' : '#ef4444',
    })),
  ];

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Baseline vs Comparison Routes</h2>

        {/* Baseline Info */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-green-900 mb-2">Baseline Route</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-green-700">Route:</span>
              <span className="ml-2 font-medium">{comparison.baseline.routeId}</span>
            </div>
            <div>
              <span className="text-green-700">Vessel:</span>
              <span className="ml-2 font-medium">{comparison.baseline.vesselType}</span>
            </div>
            <div>
              <span className="text-green-700">Fuel:</span>
              <span className="ml-2 font-medium">{comparison.baseline.fuelType}</span>
            </div>
            <div>
              <span className="text-green-700">GHG Intensity:</span>
              <span className="ml-2 font-medium">
                {comparison.baseline.ghgIntensity.toFixed(2)} gCO₂e/MJ
              </span>
            </div>
          </div>
        </div>

        {/* Target Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="text-sm">
            <span className="text-blue-700 font-semibold">Target Intensity (2025):</span>
            <span className="ml-2 font-medium text-blue-900">
              {comparison.targetIntensity.toFixed(4)} gCO₂e/MJ
            </span>
            <span className="ml-4 text-blue-600">(2% below 91.16 gCO₂e/MJ)</span>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto mb-6">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="table-header">
                <th className="px-6 py-3 text-left">Route ID</th>
                <th className="px-6 py-3 text-left">Vessel Type</th>
                <th className="px-6 py-3 text-left">Fuel Type</th>
                <th className="px-6 py-3 text-left">Year</th>
                <th className="px-6 py-3 text-right">GHG Intensity</th>
                <th className="px-6 py-3 text-right">% Difference</th>
                <th className="px-6 py-3 text-center">Compliant</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {comparison.comparisons.map((comp) => (
                <tr key={comp.routeId} className="hover:bg-gray-50">
                  <td className="table-cell font-medium">{comp.routeId}</td>
                  <td className="table-cell">{comp.vesselType}</td>
                  <td className="table-cell">{comp.fuelType}</td>
                  <td className="table-cell">{comp.year}</td>
                  <td className="table-cell text-right">
                    {comp.ghgIntensity.toFixed(2)} gCO₂e/MJ
                  </td>
                  <td
                    className={`table-cell text-right font-medium ${
                      comp.percentDiff > 0 ? 'text-red-600' : 'text-green-600'
                    }`}
                  >
                    {comp.percentDiff > 0 ? '+' : ''}
                    {comp.percentDiff.toFixed(2)}%
                  </td>
                  <td className="table-cell text-center">
                    {comp.compliant ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        ✓ Compliant
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        ✗ Non-Compliant
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Chart */}
        <div className="bg-gray-50 rounded-lg p-6">
          <h3 className="font-semibold text-gray-900 mb-4">GHG Intensity Comparison</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis label={{ value: 'gCO₂e/MJ', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="intensity" name="GHG Intensity" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 flex items-center justify-center space-x-6 text-sm">
            <div className="flex items-center">
              <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
              <span>Baseline</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
              <span>Compliant</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
              <span>Non-Compliant</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompareTab;
