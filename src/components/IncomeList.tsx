import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Income } from '../lib/types';
import { TrendingUp, Calendar, DollarSign, Tag, StickyNote, Trash2, Edit2, Check, X } from 'lucide-react';

export default function IncomeList() {
  const [income, setIncome] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCategory, setEditCategory] = useState('');
  const [filter, setFilter] = useState({
    category: '',
    startDate: '',
    endDate: '',
    search: '',
  });

  useEffect(() => {
    loadIncome();
  }, []);

  const loadIncome = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('income')
        .select('*')
        .eq('user_id', user.id)
        .order('income_date', { ascending: false });

      if (error) throw error;
      setIncome(data || []);
    } catch (error) {
      console.error('Error loading income:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteIncome = async (id: string) => {
    if (!confirm('Are you sure you want to delete this income record?')) return;

    try {
      const { error } = await supabase.from('income').delete().eq('id', id);
      if (error) throw error;
      setIncome(income.filter((item) => item.id !== id));
    } catch (error) {
      console.error('Error deleting income:', error);
      alert('Failed to delete income record');
    }
  };

  const startEditDate = (id: string, currentDate: string) => {
    setEditingId(id);
    setEditDate(currentDate);
  };

  const cancelEditDate = () => {
    setEditingId(null);
    setEditDate('');
  };

  const saveDate = async (id: string) => {
    if (!editDate) {
      alert('Please enter a valid date');
      return;
    }

    try {
      const { error } = await supabase
        .from('income')
        .update({ income_date: editDate })
        .eq('id', id);

      if (error) throw error;

      setIncome(income.map((item) =>
        item.id === id ? { ...item, income_date: editDate } : item
      ));
      setEditingId(null);
      setEditDate('');
    } catch (error) {
      console.error('Error updating date:', error);
      alert('Failed to update date');
    }
  };

  const startEditCategory = (id: string, currentCategory: string) => {
    setEditingCategoryId(id);
    setEditCategory(currentCategory);
  };

  const cancelEditCategory = () => {
    setEditingCategoryId(null);
    setEditCategory('');
  };

  const saveCategory = async (id: string) => {
    if (!editCategory) {
      alert('Please select a category');
      return;
    }

    try {
      const { error } = await supabase
        .from('income')
        .update({ category: editCategory })
        .eq('id', id);

      if (error) throw error;

      setIncome(income.map((item) =>
        item.id === id ? { ...item, category: editCategory } : item
      ));
      setEditingCategoryId(null);
      setEditCategory('');
    } catch (error) {
      console.error('Error updating category:', error);
      alert('Failed to update category');
    }
  };

  const filteredIncome = income.filter((item) => {
    if (filter.category && item.category !== filter.category) return false;
    if (filter.startDate && item.income_date < filter.startDate) return false;
    if (filter.endDate && item.income_date > filter.endDate) return false;
    if (
      filter.search &&
      !item.source_name.toLowerCase().includes(filter.search.toLowerCase()) &&
      !item.notes.toLowerCase().includes(filter.search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  // Group income by month
  const incomeByMonth = filteredIncome.reduce((acc, item) => {
    const date = new Date(item.income_date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthName = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });

    if (!acc[monthKey]) {
      acc[monthKey] = {
        monthName,
        income: [],
        total: 0,
        vat: 0,
      };
    }

    acc[monthKey].income.push(item);
    acc[monthKey].total += Number(item.amount);
    acc[monthKey].vat += Number(item.vat_amount || 0);

    return acc;
  }, {} as Record<string, { monthName: string; income: Income[]; total: number; vat: number }>);

  const sortedMonths = Object.entries(incomeByMonth).sort((a, b) => b[0].localeCompare(a[0]));

  const totalIncome = filteredIncome.reduce(
    (sum, item) => sum + Number(item.amount),
    0
  );

  const totalVAT = filteredIncome.reduce(
    (sum, item) => sum + Number(item.vat_amount || 0),
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Income Records</h1>
          <p className="text-gray-600 mt-2">View and manage your income</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg px-6 py-4">
          <p className="text-sm text-green-600 font-medium">Total Income</p>
          <div>
            <p className="text-2xl font-bold text-green-700">${totalIncome.toFixed(2)}</p>
            {totalVAT > 0 && (
              <p className="text-sm text-gray-400 mt-1">VAT: ${totalVAT.toFixed(2)}</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Income</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Search source or notes..."
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <select
            value={filter.category}
            onChange={(e) => setFilter({ ...filter, category: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            <option value="Sales">Sales</option>
            <option value="Services">Services</option>
            <option value="Investment">Investment</option>
            <option value="Refund">Refund</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="date"
            value={filter.startDate}
            onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
            placeholder="Start Date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
          <input
            type="date"
            value={filter.endDate}
            onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
            placeholder="End Date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      {filteredIncome.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 text-center py-12">
          <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No income records found</p>
          <p className="text-gray-500 text-sm mt-2">Start by adding your first income record</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedMonths.map(([monthKey, monthData]) => (
            <div key={monthKey} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200 px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{monthData.monthName}</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {monthData.income.length} {monthData.income.length === 1 ? 'record' : 'records'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Monthly Total</p>
                  <p className="text-2xl font-bold text-green-700">${monthData.total.toFixed(2)}</p>
                  {monthData.vat > 0 && (
                    <p className="text-xs text-gray-500">VAT: ${monthData.vat.toFixed(2)}</p>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Source
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Notes
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {monthData.income.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          {editingId === item.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="date"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                                className="px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
                              />
                              <button
                                onClick={() => saveDate(item.id)}
                                className="text-green-600 hover:text-green-700"
                                title="Save"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={cancelEditDate}
                                className="text-gray-600 hover:text-gray-700"
                                title="Cancel"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-900">
                                {new Date(item.income_date).toLocaleDateString()}
                              </span>
                              <button
                                onClick={() => startEditDate(item.id, item.income_date)}
                                className="text-gray-400 hover:text-gray-600"
                                title="Edit date"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{item.source_name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {editingCategoryId === item.id ? (
                            <div className="flex items-center gap-2">
                              <select
                                value={editCategory}
                                onChange={(e) => setEditCategory(e.target.value)}
                                className="px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
                              >
                                <option value="Sales">Sales</option>
                                <option value="Services">Services</option>
                                <option value="Investment">Investment</option>
                                <option value="Refund">Refund</option>
                                <option value="Other">Other</option>
                              </select>
                              <button
                                onClick={() => saveCategory(item.id)}
                                className="text-green-600 hover:text-green-700"
                                title="Save"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                              <button
                                onClick={cancelEditCategory}
                                className="text-gray-600 hover:text-gray-700"
                                title="Cancel"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Tag className="w-4 h-4 text-gray-400" />
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                {item.category}
                              </span>
                              <button
                                onClick={() => startEditCategory(item.id, item.category)}
                                className="text-gray-400 hover:text-gray-600"
                                title="Edit category"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-start gap-2">
                            <DollarSign className="w-4 h-4 text-green-500 mt-0.5" />
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-green-700">
                                ${Number(item.amount).toFixed(2)}
                              </span>
                              {item.vat_amount > 0 && (
                                <span className="text-xs text-gray-400 mt-0.5">
                                  VAT: ${Number(item.vat_amount).toFixed(2)}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {item.notes && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <StickyNote className="w-4 h-4 text-gray-400" />
                              <span className="truncate max-w-xs">{item.notes}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <button
                            onClick={() => deleteIncome(item.id)}
                            className="text-red-600 hover:text-red-700 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
