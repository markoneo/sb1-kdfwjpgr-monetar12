import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Invoice, Income, MonthlyExpense, MonthlyIncome } from '../lib/types';
import { DollarSign, Receipt, Calendar, TrendingUp, TrendingDown, Activity, ArrowUp, ArrowDown } from 'lucide-react';
import ExpenseChart from './ExpenseChart';

export default function Dashboard() {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return now.toISOString().slice(0, 7);
  });
  const [currentMonthExpenses, setCurrentMonthExpenses] = useState(0);
  const [currentMonthIncome, setCurrentMonthIncome] = useState(0);
  const [currentMonthExpenseVAT, setCurrentMonthExpenseVAT] = useState(0);
  const [currentMonthIncomeVAT, setCurrentMonthIncomeVAT] = useState(0);
  const [netProfit, setNetProfit] = useState(0);
  const [monthlyExpenseData, setMonthlyExpenseData] = useState<MonthlyExpense[]>([]);
  const [monthlyIncomeData, setMonthlyIncomeData] = useState<MonthlyIncome[]>([]);
  const [loading, setLoading] = useState(true);
  const [previousMonthIncome, setPreviousMonthIncome] = useState(0);
  const [previousMonthExpenses, setPreviousMonthExpenses] = useState(0);

  useEffect(() => {
    loadDashboardData();
  }, [selectedMonth]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [{ data: invoices }, { data: income }] = await Promise.all([
        supabase
          .from('invoices')
          .select('*')
          .eq('user_id', user.id)
          .order('invoice_date', { ascending: true }),
        supabase
          .from('income')
          .select('*')
          .eq('user_id', user.id)
          .order('income_date', { ascending: true }),
      ]);

      if (invoices) {
        const selectedMonthInvoices = invoices.filter(
          (inv: Invoice) => inv.invoice_date.startsWith(selectedMonth)
        );

        const totalExpense = selectedMonthInvoices.reduce(
          (sum: number, inv: Invoice) => sum + Number(inv.total_amount),
          0
        );
        const totalExpenseVAT = selectedMonthInvoices.reduce(
          (sum: number, inv: Invoice) => sum + Number(inv.vat_amount),
          0
        );

        setCurrentMonthExpenses(totalExpense);
        setCurrentMonthExpenseVAT(totalExpenseVAT);

        const prevMonth = getPreviousMonth(selectedMonth);
        const prevMonthInvoices = invoices.filter(
          (inv: Invoice) => inv.invoice_date.startsWith(prevMonth)
        );
        const prevExpense = prevMonthInvoices.reduce(
          (sum: number, inv: Invoice) => sum + Number(inv.total_amount),
          0
        );
        setPreviousMonthExpenses(prevExpense);

        const monthlyExpenseMap = new Map<string, number>();
        invoices.forEach((inv: Invoice) => {
          const month = inv.invoice_date.slice(0, 7);
          monthlyExpenseMap.set(month, (monthlyExpenseMap.get(month) || 0) + Number(inv.total_amount));
        });

        const sortedExpenses = Array.from(monthlyExpenseMap.entries())
          .map(([month, total]) => ({ month, total }))
          .sort((a, b) => a.month.localeCompare(b.month))
          .slice(-6);

        setMonthlyExpenseData(sortedExpenses);
      }

      if (income) {
        const selectedMonthIncome = income.filter(
          (inc: Income) => inc.income_date.startsWith(selectedMonth)
        );

        const totalIncome = selectedMonthIncome.reduce(
          (sum: number, inc: Income) => sum + Number(inc.amount),
          0
        );
        const totalIncomeVAT = selectedMonthIncome.reduce(
          (sum: number, inc: Income) => sum + Number(inc.vat_amount || 0),
          0
        );

        setCurrentMonthIncome(totalIncome);
        setCurrentMonthIncomeVAT(totalIncomeVAT);

        const prevMonth = getPreviousMonth(selectedMonth);
        const prevMonthIncome = income.filter(
          (inc: Income) => inc.income_date.startsWith(prevMonth)
        );
        const prevIncome = prevMonthIncome.reduce(
          (sum: number, inc: Income) => sum + Number(inc.amount),
          0
        );
        setPreviousMonthIncome(prevIncome);

        const selectedMonthInvoices = invoices?.filter(
          (inv: Invoice) => inv.invoice_date.startsWith(selectedMonth)
        ) || [];

        const totalExpenseForMonth = selectedMonthInvoices.reduce(
          (sum: number, inv: Invoice) => sum + Number(inv.total_amount),
          0
        );

        const profit = totalIncome - totalExpenseForMonth;
        setNetProfit(profit);

        const monthlyIncomeMap = new Map<string, number>();
        income.forEach((inc: Income) => {
          const month = inc.income_date.slice(0, 7);
          monthlyIncomeMap.set(month, (monthlyIncomeMap.get(month) || 0) + Number(inc.amount));
        });

        const sortedIncome = Array.from(monthlyIncomeMap.entries())
          .map(([month, total]) => ({ month, total }))
          .sort((a, b) => a.month.localeCompare(b.month))
          .slice(-6);

        setMonthlyIncomeData(sortedIncome);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPreviousMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().slice(0, 7);
  };

  const getMonthName = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const calculatePercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const incomeChange = calculatePercentageChange(currentMonthIncome, previousMonthIncome);
  const expenseChange = calculatePercentageChange(currentMonthExpenses, previousMonthExpenses);

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-violet-600"></div>
          <p className="text-lg font-medium text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              {getGreeting()}
            </h1>
            <p className="text-gray-600 mt-2 text-lg">
              Here's your financial overview for {getMonthName(selectedMonth)}
            </p>
          </div>

          <div className="glass-card rounded-2xl px-6 py-4 shadow-lg">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-violet-600" />
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent border-none focus:outline-none focus:ring-0 font-semibold text-gray-700 cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          <div className="glass-card rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-400/20 to-emerald-500/20 rounded-full blur-3xl"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl gradient-success flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                {previousMonthIncome > 0 && (
                  <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${
                    incomeChange >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {incomeChange >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                    <span className="text-sm font-bold">{Math.abs(incomeChange).toFixed(1)}%</span>
                  </div>
                )}
              </div>
              <p className="text-sm font-medium text-gray-600 mb-2">Total Income</p>
              <div>
                <p className="text-4xl font-bold text-gray-900 counter-animation">
                  ${currentMonthIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                {currentMonthIncomeVAT > 0 && (
                  <p className="text-sm text-gray-400 mt-1">
                    VAT: ${currentMonthIncomeVAT.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-400/20 to-rose-500/20 rounded-full blur-3xl"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl gradient-danger flex items-center justify-center shadow-lg">
                  <TrendingDown className="w-7 h-7 text-white" />
                </div>
                {previousMonthExpenses > 0 && (
                  <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${
                    expenseChange >= 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {expenseChange >= 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                    <span className="text-sm font-bold">{Math.abs(expenseChange).toFixed(1)}%</span>
                  </div>
                )}
              </div>
              <p className="text-sm font-medium text-gray-600 mb-2">Total Expenses</p>
              <div>
                <p className="text-4xl font-bold text-gray-900 counter-animation">
                  ${currentMonthExpenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                {currentMonthExpenseVAT > 0 && (
                  <p className="text-sm text-gray-400 mt-1">
                    VAT: ${currentMonthExpenseVAT.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-32 h-32 ${netProfit >= 0 ? 'bg-gradient-to-br from-emerald-400/20 to-green-500/20' : 'bg-gradient-to-br from-orange-400/20 to-red-500/20'} rounded-full blur-3xl`}></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-14 h-14 rounded-2xl ${netProfit >= 0 ? 'gradient-success' : 'gradient-danger'} flex items-center justify-center shadow-lg`}>
                  <Activity className="w-7 h-7 text-white" />
                </div>
              </div>
              <p className="text-sm font-medium text-gray-600 mb-2">Net Profit</p>
              <p className={`text-4xl font-bold counter-animation ${netProfit >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                ${Math.abs(netProfit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {netProfit >= 0 ? 'Profit this month' : 'Loss this month'}
              </p>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-teal-400/20 to-cyan-500/20 rounded-full blur-3xl"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg">
                  <Receipt className="w-7 h-7 text-white" />
                </div>
              </div>
              <p className="text-sm font-medium text-gray-600 mb-2">VAT Summary</p>
              <div>
                <p className="text-4xl font-bold text-gray-900 counter-animation">
                  ${currentMonthIncomeVAT.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Income VAT
                </p>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-sky-500/20 rounded-full blur-3xl"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-sky-600 flex items-center justify-center shadow-lg">
                  <Receipt className="w-7 h-7 text-white" />
                </div>
              </div>
              <p className="text-sm font-medium text-gray-600 mb-2">VAT Summary</p>
              <div>
                <p className="text-4xl font-bold text-gray-900 counter-animation">
                  ${currentMonthExpenseVAT.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Expense VAT
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-3xl p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl gradient-danger flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Expense Overview</h2>
                <p className="text-sm text-gray-600">Last 6 months trend</p>
              </div>
            </div>
            <ExpenseChart data={monthlyExpenseData} />
          </div>

          <div className="glass-card rounded-3xl p-8 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl gradient-success flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Income Overview</h2>
                <p className="text-sm text-gray-600">Last 6 months trend</p>
              </div>
            </div>
            <ExpenseChart data={monthlyIncomeData} isIncome />
          </div>
        </div>
      </div>
    </div>
  );
}
