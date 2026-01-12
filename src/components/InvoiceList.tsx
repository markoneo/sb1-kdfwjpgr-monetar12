import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Invoice } from '../lib/types';
import { FileText, Calendar, DollarSign, Tag, Trash2, Edit2, Check, X, Eye } from 'lucide-react';

export default function InvoiceList() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editCategory, setEditCategory] = useState('');
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [filter, setFilter] = useState({
    category: '',
    startDate: '',
    endDate: '',
    search: '',
  });

  useEffect(() => {
    loadInvoices();

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadInvoices();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const loadInvoices = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('user_id', user.id)
        .order('invoice_date', { ascending: false });

      if (error) throw error;
      setInvoices(data || []);
    } catch (error) {
      console.error('Error loading invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteInvoice = async (id: string) => {
    if (!confirm('Are you sure you want to delete this invoice?')) return;

    try {
      const invoice = invoices.find((inv) => inv.id === id);
      if (!invoice) return;

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error: insertError } = await supabase.from('deleted_invoices').insert({
        user_id: user.id,
        original_invoice_id: invoice.id,
        invoice_date: invoice.invoice_date,
        supplier_name: invoice.supplier_name,
        total_amount: invoice.total_amount,
        vat_amount: invoice.vat_amount,
        category: invoice.category,
        file_url: invoice.file_url,
        file_name: invoice.file_name,
        created_at: invoice.created_at,
      });

      if (insertError) throw insertError;

      const { error: deleteError } = await supabase.from('invoices').delete().eq('id', id);
      if (deleteError) throw deleteError;

      setInvoices(invoices.filter((inv) => inv.id !== id));
    } catch (error) {
      console.error('Error deleting invoice:', error);
      alert('Failed to delete invoice');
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
        .from('invoices')
        .update({ invoice_date: editDate })
        .eq('id', id);

      if (error) throw error;

      setInvoices(invoices.map((inv) =>
        inv.id === id ? { ...inv, invoice_date: editDate } : inv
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
        .from('invoices')
        .update({ category: editCategory })
        .eq('id', id);

      if (error) throw error;

      setInvoices(invoices.map((inv) =>
        inv.id === id ? { ...inv, category: editCategory } : inv
      ));
      setEditingCategoryId(null);
      setEditCategory('');
    } catch (error) {
      console.error('Error updating category:', error);
      alert('Failed to update category');
    }
  };

  const filteredInvoices = invoices.filter((inv) => {
    if (filter.category && inv.category !== filter.category) return false;
    if (filter.startDate && inv.invoice_date < filter.startDate) return false;
    if (filter.endDate && inv.invoice_date > filter.endDate) return false;
    if (
      filter.search &&
      !inv.supplier_name.toLowerCase().includes(filter.search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  // Group invoices by month
  const invoicesByMonth = filteredInvoices.reduce((acc, inv) => {
    const date = new Date(inv.invoice_date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthName = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });

    if (!acc[monthKey]) {
      acc[monthKey] = {
        monthName,
        invoices: [],
        total: 0,
        vat: 0,
      };
    }

    acc[monthKey].invoices.push(inv);
    acc[monthKey].total += Number(inv.total_amount);
    acc[monthKey].vat += Number(inv.vat_amount);

    return acc;
  }, {} as Record<string, { monthName: string; invoices: Invoice[]; total: number; vat: number }>);

  const sortedMonths = Object.entries(invoicesByMonth).sort((a, b) => b[0].localeCompare(a[0]));

  const totalExpenses = filteredInvoices.reduce(
    (sum, inv) => sum + Number(inv.total_amount),
    0
  );
  const totalVAT = filteredInvoices.reduce(
    (sum, inv) => sum + Number(inv.vat_amount),
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Expense Invoices</h1>
          <p className="text-gray-600 mt-2">View and manage your expense invoices</p>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg px-6 py-3">
          <p className="text-sm text-red-600 font-medium">Total Expenses</p>
          <p className="text-2xl font-bold text-red-700">${totalExpenses.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Invoices</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Search supplier..."
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          <select
            value={filter.category}
            onChange={(e) => setFilter({ ...filter, category: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            <option value="Fuel">Fuel</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Office">Office</option>
            <option value="Travel">Travel</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="date"
            value={filter.startDate}
            onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
            placeholder="Start Date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          <input
            type="date"
            value={filter.endDate}
            onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
            placeholder="End Date"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>
      </div>

      {filteredInvoices.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 text-center py-12">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No invoices found</p>
          <p className="text-gray-500 text-sm mt-2">Start by adding your first expense</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedMonths.map(([monthKey, monthData]) => (
            <div key={monthKey} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-red-50 to-red-100 border-b border-red-200 px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{monthData.monthName}</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {monthData.invoices.length} {monthData.invoices.length === 1 ? 'invoice' : 'invoices'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Monthly Total</p>
                  <p className="text-2xl font-bold text-red-700">${monthData.total.toFixed(2)}</p>
                  <p className="text-xs text-gray-500">VAT: ${monthData.vat.toFixed(2)}</p>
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
                        Supplier
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        VAT
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {monthData.invoices.map((invoice) => (
                      <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          {editingId === invoice.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="date"
                                value={editDate}
                                onChange={(e) => setEditDate(e.target.value)}
                                className="px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-red-500 focus:border-transparent"
                              />
                              <button
                                onClick={() => saveDate(invoice.id)}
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
                                {new Date(invoice.invoice_date).toLocaleDateString()}
                              </span>
                              <button
                                onClick={() => startEditDate(invoice.id, invoice.invoice_date)}
                                className="text-gray-400 hover:text-gray-600"
                                title="Edit date"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{invoice.supplier_name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {editingCategoryId === invoice.id ? (
                            <div className="flex items-center gap-2">
                              <select
                                value={editCategory}
                                onChange={(e) => setEditCategory(e.target.value)}
                                className="px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-red-500 focus:border-transparent"
                              >
                                <option value="Fuel">Fuel</option>
                                <option value="Maintenance">Maintenance</option>
                                <option value="Office">Office</option>
                                <option value="Travel">Travel</option>
                                <option value="Other">Other</option>
                              </select>
                              <button
                                onClick={() => saveCategory(invoice.id)}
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
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                {invoice.category}
                              </span>
                              <button
                                onClick={() => startEditCategory(invoice.id, invoice.category)}
                                className="text-gray-400 hover:text-gray-600"
                                title="Edit category"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-red-500" />
                            <span className="text-sm font-semibold text-red-700">
                              ${Number(invoice.total_amount).toFixed(2)}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-600">
                            ${Number(invoice.vat_amount).toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2">
                            {invoice.file_url && (
                              <button
                                onClick={() => setViewingInvoice(invoice)}
                                className="text-blue-600 hover:text-blue-700 transition-colors"
                                title="View invoice document"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => deleteInvoice(invoice.id)}
                              className="text-red-600 hover:text-red-700 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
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

      {filteredInvoices.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600">Total Invoices</p>
              <p className="text-2xl font-bold text-gray-900">{filteredInvoices.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-red-700">${totalExpenses.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total VAT</p>
              <p className="text-2xl font-bold text-gray-900">${totalVAT.toFixed(2)}</p>
            </div>
          </div>
        </div>
      )}

      {viewingInvoice && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4"
          onClick={() => setViewingInvoice(null)}
        >
          <div
            className="bg-white rounded-xl max-w-4xl max-h-[90vh] overflow-auto relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{viewingInvoice.supplier_name}</h3>
                <p className="text-sm text-gray-600">
                  {new Date(viewingInvoice.invoice_date).toLocaleDateString()} - ${Number(viewingInvoice.total_amount).toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => setViewingInvoice(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                title="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6">
              {viewingInvoice.file_url ? (
                <img
                  src={viewingInvoice.file_url}
                  alt={`Invoice from ${viewingInvoice.supplier_name}`}
                  className="w-full h-auto rounded-lg"
                />
              ) : (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No document available for this invoice</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
