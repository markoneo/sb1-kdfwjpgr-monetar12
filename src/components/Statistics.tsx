import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { BarChart3, TrendingUp, TrendingDown, Calendar } from 'lucide-react';

interface MonthlyStats {
  month: string;
  monthName: string;
  incomeCount: number;
  expenseCount: number;
  incomeSources: Record<string, number>;
  expenseCategories: Record<string, number>;
}

export function Statistics() {
  const [stats, setStats] = useState<MonthlyStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<string>('');

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [incomeResult, expenseResult] = await Promise.all([
        supabase
          .from('income')
          .select('income_date, source_name, category')
          .eq('user_id', user.id)
          .order('income_date', { ascending: false }),
        supabase
          .from('invoices')
          .select('invoice_date, supplier_name, category')
          .eq('user_id', user.id)
          .order('invoice_date', { ascending: false })
      ]);

      const monthlyData: Record<string, MonthlyStats> = {};

      if (incomeResult.data) {
        incomeResult.data.forEach((item) => {
          const date = new Date(item.income_date);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          const monthName = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });

          if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = {
              month: monthKey,
              monthName,
              incomeCount: 0,
              expenseCount: 0,
              incomeSources: {},
              expenseCategories: {}
            };
          }

          monthlyData[monthKey].incomeCount++;

          const source = item.source_name || 'Unknown';
          monthlyData[monthKey].incomeSources[source] = (monthlyData[monthKey].incomeSources[source] || 0) + 1;
        });
      }

      if (expenseResult.data) {
        expenseResult.data.forEach((item) => {
          const date = new Date(item.invoice_date);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          const monthName = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });

          if (!monthlyData[monthKey]) {
            monthlyData[monthKey] = {
              month: monthKey,
              monthName,
              incomeCount: 0,
              expenseCount: 0,
              incomeSources: {},
              expenseCategories: {}
            };
          }

          monthlyData[monthKey].expenseCount++;

          const category = item.category || 'Other';
          monthlyData[monthKey].expenseCategories[category] = (monthlyData[monthKey].expenseCategories[category] || 0) + 1;
        });
      }

      const sortedStats = Object.values(monthlyData).sort((a, b) => b.month.localeCompare(a.month));
      setStats(sortedStats);

      if (sortedStats.length > 0 && !selectedMonth) {
        setSelectedMonth(sortedStats[0].month);
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const selectedStats = stats.find(s => s.month === selectedMonth);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Statistics</h1>
          <p className="text-gray-600 mt-2">Invoice counts by month and category</p>
        </div>
        <BarChart3 className="w-12 h-12 text-blue-600" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Month
        </label>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {stats.map((stat) => (
            <option key={stat.month} value={stat.month}>
              {stat.monthName}
            </option>
          ))}
        </select>
      </div>

      {selectedStats && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl shadow-sm border border-green-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Income Invoices</h3>
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-4xl font-bold text-green-700 mb-2">
                {selectedStats.incomeCount}
              </div>
              <p className="text-sm text-gray-600">Total income records</p>
            </div>

            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl shadow-sm border border-red-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Expense Invoices</h3>
                <TrendingDown className="w-6 h-6 text-red-600" />
              </div>
              <div className="text-4xl font-bold text-red-700 mb-2">
                {selectedStats.expenseCount}
              </div>
              <p className="text-sm text-gray-600">Total expense records</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200 px-6 py-4">
                <h3 className="text-lg font-semibold text-gray-900">Income by Source</h3>
                <p className="text-sm text-gray-600 mt-1">Number of invoices per source</p>
              </div>
              <div className="p-6">
                {Object.keys(selectedStats.incomeSources).length > 0 ? (
                  <div className="space-y-4">
                    {Object.entries(selectedStats.incomeSources)
                      .sort((a, b) => b[1] - a[1])
                      .map(([source, count]) => (
                        <div key={source} className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700 truncate max-w-xs" title={source}>
                                {source}
                              </span>
                              <span className="text-sm font-bold text-green-700 ml-2">
                                {count}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-green-500 h-2 rounded-full transition-all duration-300"
                                style={{
                                  width: `${(count / selectedStats.incomeCount) * 100}%`
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No income records for this month</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-red-50 to-red-100 border-b border-red-200 px-6 py-4">
                <h3 className="text-lg font-semibold text-gray-900">Expenses by Category</h3>
                <p className="text-sm text-gray-600 mt-1">Number of invoices per category</p>
              </div>
              <div className="p-6">
                {Object.keys(selectedStats.expenseCategories).length > 0 ? (
                  <div className="space-y-4">
                    {Object.entries(selectedStats.expenseCategories)
                      .sort((a, b) => b[1] - a[1])
                      .map(([category, count]) => (
                        <div key={category} className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium text-gray-700">
                                {category}
                              </span>
                              <span className="text-sm font-bold text-red-700 ml-2">
                                {count}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-red-500 h-2 rounded-full transition-all duration-300"
                                style={{
                                  width: `${(count / selectedStats.expenseCount) * 100}%`
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No expense records for this month</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Calendar className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Monthly Overview</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Total Invoices</p>
                <p className="text-3xl font-bold text-blue-700">
                  {selectedStats.incomeCount + selectedStats.expenseCount}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Unique Income Sources</p>
                <p className="text-3xl font-bold text-green-700">
                  {Object.keys(selectedStats.incomeSources).length}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Expense Categories</p>
                <p className="text-3xl font-bold text-red-700">
                  {Object.keys(selectedStats.expenseCategories).length}
                </p>
              </div>
            </div>
          </div>
        </>
      )}

      {stats.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No data available</p>
          <p className="text-gray-500 text-sm mt-2">Start by adding income and expense records</p>
        </div>
      )}
    </div>
  );
}
