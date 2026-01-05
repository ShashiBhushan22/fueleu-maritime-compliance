import React, { useState, useEffect } from 'react';
import { ComplianceService } from './adapters/infrastructure/ComplianceService';
import { PoolService } from './adapters/infrastructure/PoolService';

const complianceService = new ComplianceService();
const poolService = new PoolService();

interface PoolMember {
  shipId: string;
  cb: number;
  selected: boolean;
}

const PoolingTab: React.FC = () => {
  const [year, setYear] = useState(2024);
  const [ships, setShips] = useState<PoolMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [poolResult, setPoolResult] = useState<any>(null);

  const loadShipData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load CB for all ships
      const shipIds = ['R001', 'R002', 'R003', 'R004', 'R005'];
      const shipData = await Promise.all(
        shipIds.map(async (shipId) => {
          try {
            const cb = await complianceService.getAdjustedCB(shipId, year);
            return {
              shipId,
              cb: cb.adjustedCB,
              selected: false,
            };
          } catch {
            return null;
          }
        })
      );

      setShips(shipData.filter((s) => s !== null) as PoolMember[]);
    } catch (err: any) {
      setError(err.message || 'Failed to load ship data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShipData();
  }, [year]);

  const toggleShipSelection = (shipId: string) => {
    setShips((prev) =>
      prev.map((ship) =>
        ship.shipId === shipId ? { ...ship, selected: !ship.selected } : ship
      )
    );
  };

  const getSelectedShips = () => ships.filter((s) => s.selected);

  const getTotalCB = () =>
    getSelectedShips().reduce((sum, ship) => sum + ship.cb, 0);

  const canCreatePool = () => {
    const selected = getSelectedShips();
    return selected.length >= 2 && getTotalCB() >= 0;
  };

  const handleCreatePool = async () => {
    const selected = getSelectedShips();
    if (selected.length < 2) {
      alert('Pool must have at least 2 members');
      return;
    }

    if (getTotalCB() < 0) {
      alert('Total CB must be >= 0');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const members = selected.map((s) => ({
        shipId: s.shipId,
        cb: s.cb,
      }));

      const result = await poolService.createPool(year, members);
      setPoolResult(result);
      await loadShipData(); // Reload to see updated CBs
      alert('Pool created successfully!');
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const totalCB = getTotalCB();
  const isValidPool = canCreatePool();

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Pooling - Article 21</h2>

        {/* Year Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Year
            </label>
            <select
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              className="input-field"
            >
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>

          <div className="flex items-end">
            <button onClick={loadShipData} className="btn-primary w-full">
              Load Ships
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-2 text-gray-600">Loading...</p>
          </div>
        )}

        {!loading && ships.length > 0 && (
          <>
            {/* Ship Selection */}
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Select Pool Members</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr className="table-header">
                      <th className="px-6 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={getSelectedShips().length === ships.length}
                          onChange={() => {
                            const allSelected =
                              getSelectedShips().length === ships.length;
                            setShips((prev) =>
                              prev.map((s) => ({ ...s, selected: !allSelected }))
                            );
                          }}
                          className="rounded"
                        />
                      </th>
                      <th className="px-6 py-3 text-left">Ship ID</th>
                      <th className="px-6 py-3 text-right">Adjusted CB</th>
                      <th className="px-6 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {ships.map((ship) => (
                      <tr
                        key={ship.shipId}
                        className={`hover:bg-gray-50 cursor-pointer ${
                          ship.selected ? 'bg-blue-50' : ''
                        }`}
                        onClick={() => toggleShipSelection(ship.shipId)}
                      >
                        <td className="table-cell">
                          <input
                            type="checkbox"
                            checked={ship.selected}
                            onChange={() => {}}
                            className="rounded"
                          />
                        </td>
                        <td className="table-cell font-medium">{ship.shipId}</td>
                        <td
                          className={`table-cell text-right font-semibold ${
                            ship.cb >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {ship.cb.toFixed(2)} gCO₂eq
                        </td>
                        <td className="table-cell text-center">
                          {ship.cb >= 0 ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Surplus
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                              Deficit
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pool Summary */}
            {getSelectedShips().length > 0 && (
              <div
                className={`rounded-lg p-4 mb-6 ${
                  isValidPool ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
                } border`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Pool Summary</h3>
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">{getSelectedShips().length}</span>{' '}
                      members selected
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600">Total CB</div>
                    <div
                      className={`text-2xl font-bold ${
                        totalCB >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {totalCB.toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-600">gCO₂eq</div>
                  </div>
                </div>

                {!isValidPool && (
                  <div className="mt-3 text-sm text-red-700">
                    {getSelectedShips().length < 2 && (
                      <p>• Pool must have at least 2 members</p>
                    )}
                    {totalCB < 0 && <p>• Total CB must be ≥ 0</p>}
                  </div>
                )}
              </div>
            )}

            {/* Create Pool Button */}
            <button
              onClick={handleCreatePool}
              disabled={loading || !isValidPool}
              className="btn-primary w-full"
            >
              Create Pool
            </button>

            {/* Pool Result */}
            {poolResult && (
              <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-900 mb-3">Pool Created!</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr className="bg-green-100">
                        <th className="px-4 py-2 text-left text-xs font-medium text-green-800 uppercase">
                          Ship ID
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-green-800 uppercase">
                          CB Before
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-green-800 uppercase">
                          CB After
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-green-800 uppercase">
                          Change
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {poolResult.members.map((member: any) => {
                        const change = member.cbAfter - member.cbBefore;
                        return (
                          <tr key={member.shipId}>
                            <td className="px-4 py-2 text-sm font-medium">
                              {member.shipId}
                            </td>
                            <td className="px-4 py-2 text-sm text-right">
                              {member.cbBefore.toFixed(2)}
                            </td>
                            <td className="px-4 py-2 text-sm text-right">
                              {member.cbAfter.toFixed(2)}
                            </td>
                            <td
                              className={`px-4 py-2 text-sm text-right font-medium ${
                                change >= 0 ? 'text-green-600' : 'text-red-600'
                              }`}
                            >
                              {change > 0 ? '+' : ''}
                              {change.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PoolingTab;
