import type { MonthlyExpense } from '../lib/types';

interface ExpenseChartProps {
  data: MonthlyExpense[];
  isIncome?: boolean;
}

export default function ExpenseChart({ data, isIncome = false }: ExpenseChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">No data available</p>
          <p className="text-sm text-gray-400 mt-1">Start adding transactions to see trends</p>
        </div>
      </div>
    );
  }

  const maxValue = Math.max(...data.map((d) => d.total));
  const chartHeight = 220;

  const formatMonth = (month: string) => {
    return new Date(month + '-01').toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit',
    });
  };

  const getBarGradient = () => {
    if (isIncome) {
      return 'bg-gradient-to-t from-emerald-500 via-green-400 to-green-300';
    }
    return 'bg-gradient-to-t from-rose-500 via-red-400 to-red-300';
  };

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-3 h-64">
        {data.map((item, index) => {
          const barHeight = maxValue > 0 ? (item.total / maxValue) * chartHeight : 0;

          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-3 group">
              <div className="relative w-full flex flex-col items-center justify-end" style={{ height: chartHeight }}>
                <div className={`absolute -top-8 text-xs font-bold transition-all duration-200 ${
                  isIncome ? 'text-green-700 group-hover:text-green-800' : 'text-red-700 group-hover:text-red-800'
                }`}>
                  ${item.total >= 1000 ? `${(item.total / 1000).toFixed(1)}k` : item.total.toFixed(0)}
                </div>
                <div className="relative w-full">
                  <div
                    className={`w-full ${getBarGradient()} rounded-t-2xl transition-all duration-500 transform group-hover:scale-105 group-hover:shadow-lg cursor-pointer relative overflow-hidden`}
                    style={{
                      height: `${barHeight}px`,
                      minHeight: barHeight > 0 ? '8px' : '0px'
                    }}
                    title={`${formatMonth(item.month)}: $${item.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  >
                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-200"></div>
                  </div>
                  <div className={`absolute bottom-0 left-0 right-0 h-1 ${
                    isIncome ? 'bg-green-200' : 'bg-red-200'
                  }`}></div>
                </div>
              </div>
              <div className="text-xs font-semibold text-gray-600 group-hover:text-gray-900 transition-colors">
                {formatMonth(item.month)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${isIncome ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-gray-600 font-medium">
              Total:
              <span className={`ml-2 font-bold ${isIncome ? 'text-green-700' : 'text-red-700'}`}>
                ${data.reduce((sum, item) => sum + item.total, 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </span>
          </div>
          <div className="text-gray-500">
            Avg: <span className="font-semibold text-gray-700">
              ${(data.reduce((sum, item) => sum + item.total, 0) / data.length).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
