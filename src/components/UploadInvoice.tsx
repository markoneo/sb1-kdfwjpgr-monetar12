import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { InvoiceCategory } from '../lib/types';
import { Upload, CheckCircle, AlertCircle, Sparkles, FileSpreadsheet } from 'lucide-react';

export default function UploadInvoice() {
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<'document' | 'csv'>('document');
  const [formData, setFormData] = useState({
    invoice_date: '',
    supplier_name: '',
    total_amount: '',
    vat_amount: '',
    category: 'Other' as InvoiceCategory,
  });
  const [uploading, setUploading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [csvRecords, setCsvRecords] = useState<any[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const categories: InvoiceCategory[] = ['Fuel', 'Maintenance', 'Office', 'Travel', 'Other'];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (uploadMode === 'csv') {
        if (selectedFile.type === 'text/csv' || selectedFile.name.endsWith('.csv')) {
          setFile(selectedFile);
          setMessage(null);
          await parseCSV(selectedFile);
        } else {
          setMessage({ type: 'error', text: 'Please select a CSV file' });
          setFile(null);
        }
      } else {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (validTypes.includes(selectedFile.type)) {
          setFile(selectedFile);
          setMessage(null);
          setShowManualForm(false);

          const reader = new FileReader();
          reader.onloadend = () => {
            setFilePreview(reader.result as string);
          };
          reader.readAsDataURL(selectedFile);

          await parseInvoiceWithAI(selectedFile);
        } else {
          setMessage({ type: 'error', text: 'Please select a JPG or PNG file' });
          setFile(null);
          setFilePreview(null);
        }
      }
    }
  };

  const parseCSV = async (file: File) => {
    setParsing(true);
    setMessage({ type: 'info', text: 'Parsing CSV file...' });

    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());

      if (lines.length === 0) {
        throw new Error('CSV file is empty');
      }

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const records = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim());
        const record: any = {};

        headers.forEach((header, index) => {
          record[header] = values[index] || '';
        });

        const dateField = headers.find(h => h.includes('date')) || headers[0];
        const amountField = headers.find(h => h.includes('amount') || h.includes('total') || h.includes('price')) || headers[1];
        const vatField = headers.find(h => h.includes('vat') || h.includes('tax'));
        const supplierField = headers.find(h => h.includes('supplier') || h.includes('vendor') || h.includes('name')) || headers[2];

        const parsedRecord = {
          invoice_date: record[dateField] || '',
          total_amount: parseFloat(record[amountField]?.replace(/[^0-9.-]/g, '') || '0'),
          vat_amount: vatField ? parseFloat(record[vatField]?.replace(/[^0-9.-]/g, '') || '0') : 0,
          supplier_name: record[supplierField] || 'Unknown',
          category: 'Other' as InvoiceCategory,
        };

        if (parsedRecord.total_amount > 0) {
          records.push(parsedRecord);
        }
      }

      setCsvRecords(records);
      setParsing(false);
      setMessage({
        type: 'success',
        text: `Successfully parsed ${records.length} invoice records from CSV`
      });
    } catch (error) {
      console.error('Error parsing CSV:', error);
      setParsing(false);
      setMessage({ type: 'error', text: 'Failed to parse CSV file. Please check the format.' });
    }
  };

  const parseInvoiceWithAI = async (file: File) => {
    setParsing(true);
    setMessage({ type: 'info', text: 'Extracting invoice data with AI...' });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setMessage({ type: 'error', text: 'You must be logged in' });
        setParsing(false);
        return;
      }

      const formData = new FormData();
      formData.append('file', file);

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/parse-invoice`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const result = await response.json();
      console.log('Parse result:', result, 'Response status:', response.status);

      if (result.success && result.invoice_date && result.supplier_name && result.total_amount) {
        setFormData({
          invoice_date: result.invoice_date,
          supplier_name: result.supplier_name,
          total_amount: result.total_amount.toString(),
          vat_amount: result.vat_amount ? result.vat_amount.toString() : '0',
          category: 'Other',
        });
        setShowManualForm(true);
        setParsing(false);
        setMessage({ type: 'success', text: 'Invoice data extracted successfully! Please review and submit.' });
      } else {
        setFormData({
          invoice_date: result.invoice_date || '',
          supplier_name: result.supplier_name || '',
          total_amount: result.total_amount ? result.total_amount.toString() : '',
          vat_amount: result.vat_amount ? result.vat_amount.toString() : '',
          category: 'Other',
        });
        setShowManualForm(true);
        setParsing(false);
        setMessage({ type: 'info', text: result.error || 'Failed to parse invoice. Please enter details manually.' });
      }
    } catch (error) {
      console.error('Error parsing invoice:', error);
      setShowManualForm(true);
      setParsing(false);
      setMessage({ type: 'info', text: 'Please enter invoice details manually.' });
    }
  };

  const saveInvoiceToDatabase = async (
    data: {
      invoice_date: string;
      supplier_name: string;
      total_amount: number;
      vat_amount: number;
      category: InvoiceCategory;
    }
  ) => {
    setUploading(true);
    setMessage({ type: 'info', text: 'Saving invoice...' });

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setMessage({ type: 'error', text: 'You must be logged in to save invoices' });
        setUploading(false);
        return;
      }

      let fileUrl: string | null = null;
      let fileName: string | null = null;

      if (file && uploadMode === 'document') {
        const fileExt = file.name.split('.').pop();
        const filePath = `${user.id}/${Date.now()}.${fileExt}`;

        console.log('Uploading file to:', filePath);
        const { error: uploadError } = await supabase.storage
          .from('invoices')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          console.error('File upload error:', uploadError);
          setMessage({ type: 'error', text: `Failed to upload file: ${uploadError.message}. Saving invoice data only.` });
        } else {
          const { data: urlData } = supabase.storage
            .from('invoices')
            .getPublicUrl(filePath);

          fileUrl = urlData.publicUrl;
          fileName = file.name;
          console.log('File uploaded successfully. URL:', fileUrl);
        }
      }

      console.log('Saving invoice with file_url:', fileUrl, 'file_name:', fileName);

      const { error: dbError } = await supabase.from('invoices').insert({
        user_id: user.id,
        invoice_date: data.invoice_date,
        supplier_name: data.supplier_name,
        total_amount: data.total_amount,
        vat_amount: data.vat_amount,
        category: data.category,
        file_url: fileUrl,
        file_name: fileName,
      });

      if (dbError) throw dbError;

      setMessage({ type: 'success', text: 'Invoice saved successfully!' });
      setTimeout(() => {
        resetForm();
      }, 5000);
    } catch (error) {
      console.error('Error saving invoice:', error);
      setMessage({ type: 'error', text: 'Failed to save invoice. Please try again.' });
    } finally {
      setUploading(false);
      setParsing(false);
    }
  };

  const saveBulkInvoicesToDatabase = async () => {
    if (csvRecords.length === 0) return;

    setUploading(true);
    setMessage({ type: 'info', text: `Saving ${csvRecords.length} invoice records...` });

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setMessage({ type: 'error', text: 'You must be logged in to save invoices' });
        setUploading(false);
        return;
      }

      const records = csvRecords.map(record => ({
        user_id: user.id,
        invoice_date: record.invoice_date,
        supplier_name: record.supplier_name,
        total_amount: record.total_amount,
        vat_amount: record.vat_amount,
        category: record.category,
      }));

      const { error: dbError } = await supabase.from('invoices').insert(records);

      if (dbError) throw dbError;

      setMessage({ type: 'success', text: `Successfully saved ${records.length} invoice records!` });
      resetForm();
    } catch (error) {
      console.error('Error saving bulk invoices:', error);
      setMessage({ type: 'error', text: 'Failed to save invoice records. Please try again.' });
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setFilePreview(null);
    setShowManualForm(false);
    setCsvRecords([]);
    setFormData({
      invoice_date: '',
      supplier_name: '',
      total_amount: '',
      vat_amount: '',
      category: 'Other',
    });
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.invoice_date || !formData.supplier_name || !formData.total_amount) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      return;
    }

    await saveInvoiceToDatabase({
      invoice_date: formData.invoice_date,
      supplier_name: formData.supplier_name,
      total_amount: parseFloat(formData.total_amount),
      vat_amount: parseFloat(formData.vat_amount) || 0,
      category: formData.category,
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Add Expense Invoice</h1>
        <p className="text-gray-600 mt-2">Upload invoices from documents or import from CSV</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Upload Method
          </label>
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => {
                setUploadMode('document');
                resetForm();
              }}
              className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-lg border-2 transition-all ${
                uploadMode === 'document'
                  ? 'border-red-500 bg-red-50 text-red-700'
                  : 'border-gray-300 bg-white text-gray-600 hover:border-red-300'
              }`}
            >
              <Upload className="w-5 h-5" />
              <div className="text-left">
                <div className="font-semibold">Document</div>
                <div className="text-xs">JPG, PNG with AI extraction</div>
              </div>
            </button>

            <button
              onClick={() => {
                setUploadMode('csv');
                resetForm();
              }}
              className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-lg border-2 transition-all ${
                uploadMode === 'csv'
                  ? 'border-red-500 bg-red-50 text-red-700'
                  : 'border-gray-300 bg-white text-gray-600 hover:border-red-300'
              }`}
            >
              <FileSpreadsheet className="w-5 h-5" />
              <div className="text-left">
                <div className="font-semibold">CSV Import</div>
                <div className="text-xs">Bulk import from CSV file</div>
              </div>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {uploadMode === 'csv' ? 'Upload CSV File' : 'Invoice Document'}
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-red-400 transition-colors">
            {uploadMode === 'csv' ? (
              <FileSpreadsheet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            ) : (
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            )}
            <label htmlFor="file-upload" className="cursor-pointer">
              <span className="text-red-600 hover:text-red-700 font-medium">
                Choose a file
              </span>
              <span className="text-gray-600"> or drag and drop</span>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                accept={uploadMode === 'csv' ? '.csv' : '.jpg,.jpeg,.png'}
                onChange={handleFileChange}
                disabled={parsing || uploading}
              />
            </label>
            <p className="text-sm text-gray-500 mt-2">
              {uploadMode === 'csv'
                ? 'CSV file with columns: date, supplier/vendor, amount, vat (optional)'
                : 'JPG or PNG (max 10MB)'}
            </p>
            {file && (
              <div className="mt-3">
                <p className="text-sm text-green-600 font-medium">{file.name}</p>
                {parsing && (
                  <div className="flex items-center justify-center gap-2 mt-2 text-blue-600">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                    <span className="text-sm">Extracting invoice data with AI...</span>
                  </div>
                )}
                {uploading && (
                  <div className="flex items-center justify-center gap-2 mt-2 text-blue-600">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    <span className="text-sm">Saving invoice...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {filePreview && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preview
            </label>
            <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
              <img
                src={filePreview}
                alt="Invoice preview"
                className="w-full h-auto max-h-96 object-contain"
              />
            </div>
          </div>
        )}

        {message && (
          <div
            className={`flex items-center gap-3 p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800'
                : message.type === 'error'
                ? 'bg-red-50 text-red-800'
                : 'bg-blue-50 text-blue-800'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : message.type === 'error' ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            <span className="text-sm font-medium">{message.text}</span>
          </div>
        )}

        {showManualForm && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="invoice_date" className="block text-sm font-medium text-gray-700 mb-2">
                  Invoice Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  id="invoice_date"
                  value={formData.invoice_date}
                  onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as InvoiceCategory })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="supplier_name" className="block text-sm font-medium text-gray-700 mb-2">
                Supplier Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="supplier_name"
                value={formData.supplier_name}
                onChange={(e) => setFormData({ ...formData, supplier_name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter supplier name"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="total_amount" className="block text-sm font-medium text-gray-700 mb-2">
                  Total Amount <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    id="total_amount"
                    step="0.01"
                    min="0"
                    value={formData.total_amount}
                    onChange={(e) => setFormData({ ...formData, total_amount: e.target.value })}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="vat_amount" className="block text-sm font-medium text-gray-700 mb-2">
                  VAT Amount
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-2 text-gray-500">$</span>
                  <input
                    type="number"
                    id="vat_amount"
                    step="0.01"
                    min="0"
                    value={formData.vat_amount}
                    onChange={(e) => setFormData({ ...formData, vat_amount: e.target.value })}
                    className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Saving...
                </span>
              ) : (
                'Save Invoice'
              )}
            </button>
          </form>
        )}

        {csvRecords.length > 0 && (
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 mb-2">
                Found {csvRecords.length} Invoice Records
              </h3>
              <p className="text-sm text-red-700">
                Review the extracted data below and click Import to save to database.
              </p>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto max-h-96">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Supplier
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        Amount
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        VAT
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {csvRecords.map((record, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap text-gray-900">
                          {record.invoice_date}
                        </td>
                        <td className="px-4 py-3 text-gray-900">
                          {record.supplier_name}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right font-semibold text-red-700">
                          ${record.total_amount.toFixed(2)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-right text-gray-600">
                          ${record.vat_amount.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 border-t border-gray-200">
                    <tr>
                      <td colSpan={2} className="px-4 py-3 text-sm font-medium text-gray-900">
                        Total
                      </td>
                      <td className="px-4 py-3 text-right text-lg font-bold text-red-700">
                        ${csvRecords.reduce((sum, r) => sum + r.total_amount, 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-lg font-bold text-gray-900">
                        ${csvRecords.reduce((sum, r) => sum + r.vat_amount, 0).toFixed(2)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <button
              onClick={saveBulkInvoicesToDatabase}
              disabled={uploading}
              className="w-full bg-red-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Importing...
                </span>
              ) : (
                `Import ${csvRecords.length} Invoice Records`
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
