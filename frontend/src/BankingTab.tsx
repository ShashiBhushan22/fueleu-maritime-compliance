import React, { useState, useEffect } from 'react';
import { ComplianceService } from './adapters/infrastructure/ComplianceService';
import { BankingService } from './adapters/infrastructure/BankingService';

const complianceService = new ComplianceService();
const bankingService = new BankingService();

const BankingTab: React.FC = () => {
  const [shipId, setShipId] = useState('R001');
  const [year, setYear] = useState(2024);
  const [cbData, setCbData] = useState<any>(null);
  const [bankingData, setBankingData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applyAmount, setApplyAmount] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [cb, banking] = await Promise.all([
        complianceService.getAdjustedCB(shipId, year),
        bankingService.getRecords(shipId, year),
      ]);

      setCbData(cb);
      setBankingData(banking);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [shipId, year]);

  const handleBankSurplus = async () => {
    if (!cbData || cbData.adjustedCB <= 0) {
      alert('Cannot bank negative or zero CB');
      return;
    }

    try {
      setLoading(true);
      await bankingService.bankSurplus(shipId, year);
      await loadData();
      alert('Successfully banked surplus');
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyBanked = async () => {
    const amount = parseFloat(applyAmount);
    if (!amount || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    try {
      setLoading(true);
      await bankingService.applyBanked(shipId, year, amount);
      await loadData();
      setApplyAmount('');
      alert('Successfully applied banked surplus');
    } catch (err: any) {
      alert(`Error: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Banking - Article 20</h2>

        {/* Ship and Year Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ship ID
            </label>
            <select
              value={shipId}
              onChange={(e) => setShipId(e.target.value)}
              className="input-field"
            >
              <option value="R001">R001</option>
              <option value="R002">R002</option>
              <option value="R003">R003</option>
              <option value="R004">R004</option>
              <option value="R005">R005</option>
            </select>
          </div>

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
            <button onClick={loadData} className="btn-primary w-full">
              Load Data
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

        {!loading && cbData && bankingData && (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-sm text-blue-700 font-medium">Original CB</div>
                <div className="text-2xl font-bold text-blue-900 mt-1">
                  {cbData.cbOriginal.toFixed(2)}
                </div>
                <div className="text-xs text-blue-600 mt-1">gCO₂eq</div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-sm text-green-700 font-medium">Banked Applied</div>
                <div className="text-2xl font-bold text-green-900 mt-1">
                  {cbData.bankedApplied.toFixed(2)}
                </div>
                <div className="text-xs text-green-600 mt-1">gCO₂eq</div>
              </div>

              <div
                className={`rounded-lg p-4 ${
                  cbData.adjustedCB >= 0 ? 'bg-green-50' : 'bg-red-50'
                }`}
              >
                <div
                  className={`text-sm font-medium ${
                    cbData.adjustedCB >= 0 ? 'text-green-700' : 'text-red-700'
                  }`}
                >
                  Adjusted CB
                </div>
                <div
                  className={`text-2xl font-bold mt-1 ${
                    cbData.adjustedCB >= 0 ? 'text-green-900' : 'text-red-900'
                  }`}
                >
                  {cbData.adjustedCB.toFixed(2)}
                </div>
                <div
                  className={`text-xs mt-1 ${
                    cbData.adjustedCB >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  gCO₂eq {cbData.adjustedCB >= 0 ? '(Surplus)' : '(Deficit)'}
                </div>
              </div>
            </div>

            {/* Banking Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Banking Summary</h3>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-gray-600">Total Banked</div>
                  <div className="font-semibold text-gray-900 mt-1">
                    {bankingData.summary.totalBanked.toFixed(2)} gCO₂eq
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Total Applied</div>
                  <div className="font-semibold text-gray-900 mt-1">
                    {bankingData.summary.totalApplied.toFixed(2)} gCO₂eq
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Remaining</div>
                  <div className="font-semibold text-gray-900 mt-1">
                    {bankingData.summary.totalRemaining.toFixed(2)} gCO₂eq
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Bank Surplus */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Bank Surplus</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Bank positive compliance balance for future use
                </p>
                <button
                  onClick={handleBankSurplus}
                  disabled={loading || cbData.adjustedCB <= 0}
                  className="btn-primary w-full"
                >
                  Bank Current Surplus
                </button>
                {cbData.adjustedCB <= 0 && (
                  <p className="text-xs text-red-600 mt-2">
                    Cannot bank negative or zero CB
                  </p>
                )}
              </div>

              {/* Apply Banked */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Apply Banked</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Apply banked surplus to current deficit
                </p>
                <div className="space-y-3">
                  <input
                    type="number"
                    value={applyAmount}
                    onChange={(e) => setApplyAmount(e.target.value)}
                    placeholder="Amount (gCO₂eq)"
                    className="input-field"
                    min="0"
                    step="0.01"
                  />
                  <button
                    onClick={handleApplyBanked}
                    disabled={loading || !applyAmount}
                    className="btn-primary w-full"
                  >
                    Apply Amount
                  </button>
                  <p className="text-xs text-gray-600">
                    Available: {bankingData.summary.totalRemaining.toFixed(2)} gCO₂eq
                  </p>
                </div>
              </div>
            </div>

            {/* Banking Records */}
            {bankingData.records.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Banking Records</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr className="table-header">
                        <th className="px-6 py-3 text-left">Banked At</th>
                        <th className="px-6 py-3 text-right">Amount</th>
                        <th className="px-6 py-3 text-right">Applied</th>
                        <th className="px-6 py-3 text-right">Remaining</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {bankingData.records.map((record: any) => (
                        <tr key={record.id} className="hover:bg-gray-50">
                          <td className="table-cell">
                            {new Date(record.bankedAt).toLocaleDateString()}
                          </td>
                          <td className="table-cell text-right">
                            {record.amountGco2eq.toFixed(2)}
                          </td>
                          <td className="table-cell text-right">
                            {record.appliedAmount.toFixed(2)}
                          </td>
                          <td className="table-cell text-right font-medium">
                            {record.remainingAmount.toFixed(2)}
                          </td>
                        </tr>
                      ))}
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

export default BankingTab;
