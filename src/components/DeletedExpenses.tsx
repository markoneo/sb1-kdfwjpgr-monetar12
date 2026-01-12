import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Trash2, Calendar, DollarSign, Tag, FileText, Eye, X, RotateCcw } from 'lucide-react';

interface DeletedInvoice {
  id: string;
  original_invoice_id: string;
  invoice_date: string;
  supplier_name: string;
  total_amount: string;
  vat_amount: string;
  category: string;
  file_url?: string;
  file_name?: string;
  deleted_at: string;
  created_at: string;
}

export default function DeletedExpenses() {
  const [deletedInvoices, setDeletedInvoices] = useState<DeletedInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingInvoice, setViewingInvoice] = useState<DeletedInvoice | null>(null);
  const [filter, setFilter] = useState({
    category: '',
    search: '',
  });

  useEffect(() => {
    loadDeletedInvoices();
  }, []);

  const loadDeletedInvoices = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('deleted_invoices')
        .select('*')
        .eq('user_id', user.id)
        .order('deleted_at', { ascending: false });

      if (error) throw error;
      setDeletedInvoices(data || []);
    } catch (error) {
      console.error('Error loading deleted invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const restoreInvoice = async (deletedInvoice: DeletedInvoice) => {
    if (!confirm('Are you sure you want to restore this invoice?')) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error: insertError } = await supabase.from('invoices').insert({
        user_id: user.id,
        invoice_date: deletedInvoice.invoice_date,
        supplier_name: deletedInvoice.supplier_name,
        total_amount: deletedInvoice.total_amount,
        vat_amount: deletedInvoice.vat_amount,
        category: deletedInvoice.category,
        file_url: deletedInvoice.file_url,
        file_name: deletedInvoice.file_name,
      });

      if (insertError) throw insertError;

      const { error: deleteError } = await supabase
        .from('deleted_invoices')
        .delete()
        .eq('id', deletedInvoice.id);

      if (deleteError) throw deleteError;

      setDeletedInvoices(deletedInvoices.filter((inv) => inv.id !== deletedInvoice.id));
      alert('Invoice restored successfully!');
    } catch (error) {
      console.error('Error restoring invoice:', error);
      alert('Failed to restore invoice');
    }
  };

  const permanentlyDelete = async (id: string) => {
    if (!confirm('Are you sure you want to permanently delete this invoice? This action cannot be undone.')) return;

    try {
      const { error } = await supabase.from('deleted_invoices').delete().eq('id', id);
      if (error) throw error;
      setDeletedInvoices(deletedInvoices.filter((inv) => inv.id !== id));
    } catch (error) {
      console.error('Error permanently deleting invoice:', error);
      alert('Failed to permanently delete invoice');
    }
  };

  const filteredInvoices = deletedInvoices.filter((inv) => {
    if (filter.category && inv.category !== filter.category) return false;
    if (
      filter.search &&
      !inv.supplier_name.toLowerCase().includes(filter.search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const invoicesByMonth = filteredInvoices.reduce((acc, inv) => {
    const date = new Date(inv.deleted_at);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthName = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });

    if (!acc[monthKey]) {
      acc[monthKey] = {
        monthName,
        invoices: [],
        total: 0,
      };
    }

    acc[monthKey].invoices.push(inv);
    acc[monthKey].total += Number(inv.total_amount);

    return acc;
  }, {} as Record<string, { monthName: string; invoices: DeletedInvoice[]; total: number }>);

  const sortedMonths = Object.entries(invoicesByMonth).sort((a, b) => b[0].localeCompare(a[0]));

  const totalDeleted = filteredInvoices.reduce(
    (sum, inv) => sum + Number(inv.total_amount),
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Deleted Expenses</h1>
          <p className="text-gray-600 mt-2">View and restore deleted expense invoices</p>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg px-6 py-3">
          <p className="text-sm text-gray-600 font-medium">Total Deleted</p>
          <p className="text-2xl font-bold text-gray-700">${totalDeleted.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filter Deleted Invoices</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Search supplier..."
            value={filter.search}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent"
          />
          <select
            value={filter.category}
            onChange={(e) => setFilter({ ...filter, category: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            <option value="Fuel">Fuel</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Office">Office</option>
            <option value="Travel">Travel</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {filteredInvoices.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 text-center py-12">
          <Trash2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No deleted invoices found</p>
          <p className="text-gray-500 text-sm mt-2">Deleted expenses will appear here</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedMonths.map(([monthKey, monthData]) => (
            <div key={monthKey} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{monthData.monthName}</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {monthData.invoices.length} deleted {monthData.invoices.length === 1 ? 'invoice' : 'invoices'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Monthly Total</p>
                  <p className="text-2xl font-bold text-gray-700">${monthData.total.toFixed(2)}</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Original Date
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
                        Deleted On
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
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-900">
                              {new Date(invoice.invoice_date).toLocaleDateString()}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{invoice.supplier_name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Tag className="w-4 h-4 text-gray-400" />
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              {invoice.category}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-gray-500" />
                            <span className="text-sm font-semibold text-gray-700">
                              ${Number(invoice.total_amount).toFixed(2)}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-600">
                            {new Date(invoice.deleted_at).toLocaleDateString()}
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
                              onClick={() => restoreInvoice(invoice)}
                              className="text-green-600 hover:text-green-700 transition-colors"
                              title="Restore invoice"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => permanentlyDelete(invoice.id)}
                              className="text-red-600 hover:text-red-700 transition-colors"
                              title="Permanently delete"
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
              <p className="text-sm text-gray-600">Total Deleted</p>
              <p className="text-2xl font-bold text-gray-900">{filteredInvoices.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-2xl font-bold text-gray-700">${totalDeleted.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Latest Deletion</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Date(filteredInvoices[0].deleted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </p>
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
