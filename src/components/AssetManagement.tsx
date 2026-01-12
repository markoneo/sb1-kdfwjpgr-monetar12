import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { FixedAsset, DepreciationSchedule } from '../lib/types';
import {
  Package,
  Plus,
  Calendar,
  Euro,
  Percent,
  TrendingDown,
  Edit2,
  Trash2,
  X,
  Save,
  BarChart3,
  AlertCircle,
  Receipt,
  TrendingUp,
  Info,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { useLanguage } from '../lib/LanguageContext';

export default function AssetManagement() {
  const { t } = useLanguage();
  const [assets, setAssets] = useState<FixedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAsset, setEditingAsset] = useState<FixedAsset | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<FixedAsset | null>(null);
  const [showInvestmentReliefNote, setShowInvestmentReliefNote] = useState(false);
  const [showVehicleReliefNote, setShowVehicleReliefNote] = useState(false);

  const [formData, setFormData] = useState({
    asset_name: '',
    purchase_price: '',
    year1_rate: '',
    year2_rate: '',
    year3_rate: '',
    year4_rate: '',
    year5_rate: '',
    tax_return_eligible: false,
    tax_return_percentage: '',
    investment_relief_percentage: '',
    purchase_date: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('fixed_assets')
        .select('*')
        .eq('user_id', user.id)
        .order('purchase_date', { ascending: false });

      if (error) throw error;
      setAssets(data || []);
    } catch (error) {
      console.error('Error loading assets:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.asset_name.trim()) {
      newErrors.asset_name = 'Asset name is required';
    }

    const price = parseFloat(formData.purchase_price);
    if (!formData.purchase_price || isNaN(price) || price <= 0) {
      newErrors.purchase_price = 'Valid purchase price is required';
    }

    const yearRates = [
      { key: 'year1_rate', label: 'Year 1' },
      { key: 'year2_rate', label: 'Year 2' },
      { key: 'year3_rate', label: 'Year 3' },
      { key: 'year4_rate', label: 'Year 4' },
      { key: 'year5_rate', label: 'Year 5' },
    ];

    yearRates.forEach(({ key, label }) => {
      const rate = parseFloat(formData[key as keyof typeof formData] as string);
      if (!formData[key as keyof typeof formData] || isNaN(rate) || rate < 0 || rate > 100) {
        newErrors[key] = `${label} rate must be between 0 and 100`;
      }
    });

    if (formData.tax_return_eligible && formData.tax_return_percentage) {
      const taxRate = parseFloat(formData.tax_return_percentage);
      if (isNaN(taxRate) || taxRate < 0 || taxRate > 100) {
        newErrors.tax_return_percentage = 'Tax return rate must be between 0 and 100';
      }
    }

    if (formData.investment_relief_percentage) {
      const reliefRate = parseFloat(formData.investment_relief_percentage);
      if (isNaN(reliefRate) || reliefRate < 0 || reliefRate > 100) {
        newErrors.investment_relief_percentage = 'Investment relief rate must be between 0 and 100';
      }
    }

    if (!formData.purchase_date) {
      newErrors.purchase_date = 'Purchase date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const assetData = {
        user_id: user.id,
        asset_name: formData.asset_name.trim(),
        purchase_price: parseFloat(formData.purchase_price),
        depreciation_rate: 0,
        year1_rate: parseFloat(formData.year1_rate),
        year2_rate: parseFloat(formData.year2_rate),
        year3_rate: parseFloat(formData.year3_rate),
        year4_rate: parseFloat(formData.year4_rate),
        year5_rate: parseFloat(formData.year5_rate),
        tax_return_eligible: formData.tax_return_eligible,
        tax_return_percentage: formData.tax_return_eligible && formData.tax_return_percentage
          ? parseFloat(formData.tax_return_percentage)
          : 0,
        investment_relief_percentage: formData.investment_relief_percentage
          ? parseFloat(formData.investment_relief_percentage)
          : 0,
        purchase_date: formData.purchase_date,
      };

      if (editingAsset) {
        const { error } = await supabase
          .from('fixed_assets')
          .update(assetData)
          .eq('id', editingAsset.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('fixed_assets')
          .insert(assetData);

        if (error) throw error;
      }

      await loadAssets();
      resetForm();
    } catch (error) {
      console.error('Error saving asset:', error);
      alert('Failed to save asset');
    }
  };

  const handleEdit = (asset: FixedAsset) => {
    setEditingAsset(asset);
    setFormData({
      asset_name: asset.asset_name,
      purchase_price: asset.purchase_price.toString(),
      year1_rate: asset.year1_rate.toString(),
      year2_rate: asset.year2_rate.toString(),
      year3_rate: asset.year3_rate.toString(),
      year4_rate: asset.year4_rate.toString(),
      year5_rate: asset.year5_rate.toString(),
      tax_return_eligible: asset.tax_return_eligible || false,
      tax_return_percentage: asset.tax_return_percentage ? asset.tax_return_percentage.toString() : '',
      investment_relief_percentage: asset.investment_relief_percentage ? asset.investment_relief_percentage.toString() : '',
      purchase_date: asset.purchase_date,
    });
    setShowForm(true);
    setErrors({});
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this asset?')) return;

    try {
      const { error } = await supabase
        .from('fixed_assets')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setAssets(assets.filter((asset) => asset.id !== id));
      if (selectedAsset?.id === id) {
        setSelectedAsset(null);
      }
    } catch (error) {
      console.error('Error deleting asset:', error);
      alert('Failed to delete asset');
    }
  };

  const resetForm = () => {
    setFormData({
      asset_name: '',
      purchase_price: '',
      year1_rate: '',
      year2_rate: '',
      year3_rate: '',
      year4_rate: '',
      year5_rate: '',
      tax_return_eligible: false,
      tax_return_percentage: '',
      investment_relief_percentage: '',
      purchase_date: '',
    });
    setEditingAsset(null);
    setShowForm(false);
    setErrors({});
  };

  const calculateTaxReturn = (asset: FixedAsset): number => {
    if (!asset.tax_return_eligible || !asset.tax_return_percentage) {
      return 0;
    }
    return asset.purchase_price * (asset.tax_return_percentage / 100);
  };

  const calculateInvestmentRelief = (asset: FixedAsset): number => {
    if (!asset.investment_relief_percentage) {
      return 0;
    }
    return asset.purchase_price * (asset.investment_relief_percentage / 100);
  };

  const calculateCurrentValue = (asset: FixedAsset): number => {
    const purchaseDate = new Date(asset.purchase_date);
    const today = new Date();
    const yearsElapsed = (today.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);

    const yearlyRates = [
      asset.year1_rate,
      asset.year2_rate,
      asset.year3_rate,
      asset.year4_rate,
      asset.year5_rate,
    ];

    let remainingValue = asset.purchase_price;
    const fullYears = Math.floor(yearsElapsed);
    const partialYear = yearsElapsed - fullYears;

    for (let i = 0; i < Math.min(fullYears, 5); i++) {
      const depreciationAmount = asset.purchase_price * (yearlyRates[i] / 100);
      remainingValue -= depreciationAmount;
    }

    if (fullYears < 5 && partialYear > 0) {
      const currentYearRate = yearlyRates[fullYears];
      const partialDepreciation = asset.purchase_price * (currentYearRate / 100) * partialYear;
      remainingValue -= partialDepreciation;
    }

    return Math.max(0, remainingValue);
  };

  const calculateDepreciationSchedule = (asset: FixedAsset, years: number = 10): DepreciationSchedule[] => {
    const schedule: DepreciationSchedule[] = [];
    const purchaseYear = new Date(asset.purchase_date).getFullYear();

    const yearlyRates = [
      asset.year1_rate,
      asset.year2_rate,
      asset.year3_rate,
      asset.year4_rate,
      asset.year5_rate,
    ];

    let cumulativeDepreciation = 0;

    for (let i = 0; i < years; i++) {
      const currentYearRate = i < 5 ? yearlyRates[i] : 0;
      const annualDepreciation = asset.purchase_price * (currentYearRate / 100);
      cumulativeDepreciation += annualDepreciation;
      const bookValue = Math.max(0, asset.purchase_price - cumulativeDepreciation);

      schedule.push({
        year: i + 1,
        yearLabel: `Year ${i + 1} (${purchaseYear + i + 1})`,
        depreciationRate: currentYearRate,
        annualDepreciation,
        cumulativeDepreciation,
        bookValue,
      });

      if (bookValue === 0) break;
    }

    return schedule;
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-EU', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const totalAssetsValue = assets.reduce((sum, asset) => sum + asset.purchase_price, 0);
  const totalCurrentValue = assets.reduce((sum, asset) => sum + calculateCurrentValue(asset), 0);
  const totalDepreciation = totalAssetsValue - totalCurrentValue;
  const totalTaxReturn = assets.reduce((sum, asset) => sum + calculateTaxReturn(asset), 0);
  const totalInvestmentRelief = assets.reduce((sum, asset) => sum + calculateInvestmentRelief(asset), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t.fixedAssetsManagement}</h1>
          <p className="text-gray-600 mt-2">{t.trackAssetsDescription}</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          {showForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          {showForm ? t.cancel : t.addAsset}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowVehicleReliefNote(!showVehicleReliefNote)}
          className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Info className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900">{t.investmentReliefInfo}</h3>
              <p className="text-sm text-gray-600">{t.investmentReliefDescription}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-blue-600">
              {showVehicleReliefNote ? t.hideDetails : t.showMore}
            </span>
            {showVehicleReliefNote ? (
              <ChevronUp className="w-5 h-5 text-gray-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-600" />
            )}
          </div>
        </button>

        {showVehicleReliefNote && (
          <div className="p-6 bg-gray-50 border-t border-gray-200 space-y-6">
            <div className="bg-white rounded-lg p-5 border border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <h4 className="text-lg font-semibold text-gray-900">{t.eligibleAssets}</h4>
              </div>
              <ul className="ml-8 space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 mt-0.5 text-lg">•</span>
                  <span className="leading-relaxed">{t.electricVehicles}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 mt-0.5 text-lg">•</span>
                  <span className="leading-relaxed">{t.otherBusinessAssets}</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-lg p-5 border border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <XCircle className="w-6 h-6 text-red-600" />
                <h4 className="text-lg font-semibold text-gray-900">{t.notEligible}</h4>
              </div>
              <ul className="ml-8 space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5 text-lg">•</span>
                  <span className="leading-relaxed">{t.dieselPetrolVehicles}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5 text-lg">•</span>
                  <span className="leading-relaxed">{t.hybridVehicles}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 mt-0.5 text-lg">•</span>
                  <span className="leading-relaxed">{t.nonBusinessAssets}</span>
                </li>
              </ul>
            </div>

            <div className="bg-blue-50 rounded-lg p-5 border border-blue-200">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-6 h-6 text-blue-600" />
                <h4 className="text-lg font-semibold text-gray-900">{t.importantClarifications}</h4>
              </div>
              <ul className="ml-8 space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5 text-lg">•</span>
                  <span className="leading-relaxed">{t.reliefDoesNotReduce}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5 text-lg">•</span>
                  <span className="leading-relaxed">{t.depreciationFromFull}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5 text-lg">•</span>
                  <span className="leading-relaxed">{t.reliefTaxAllowance}</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">{t.totalAssets}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{assets.length}</p>
            </div>
            <Package className="w-10 h-10 text-indigo-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">{t.purchaseValue}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalAssetsValue)}</p>
            </div>
            <Euro className="w-10 h-10 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">{t.currentValue}</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(totalCurrentValue)}</p>
              <p className="text-xs text-red-600 mt-1">
                -{formatCurrency(totalDepreciation)} {t.depreciated}
              </p>
            </div>
            <TrendingDown className="w-10 h-10 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">{t.taxReturn}</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{formatCurrency(totalTaxReturn)}</p>
              <p className="text-xs text-gray-500 mt-1">{t.eligibleDeductions}</p>
            </div>
            <Receipt className="w-10 h-10 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">{t.investmentRelief}</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">{formatCurrency(totalInvestmentRelief)}</p>
              <p className="text-xs text-gray-500 mt-1">{t.firstYearRelief}</p>
            </div>
            <TrendingUp className="w-10 h-10 text-blue-600" />
          </div>
        </div>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            {editingAsset ? 'Edit Asset' : 'Add New Asset'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Asset Name / Description *
                </label>
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.asset_name}
                    onChange={(e) => setFormData({ ...formData, asset_name: e.target.value })}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.asset_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., Company Vehicle, Office Equipment"
                  />
                </div>
                {errors.asset_name && (
                  <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.asset_name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purchase Price (EUR) *
                </label>
                <div className="relative">
                  <Euro className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.purchase_price}
                    onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.purchase_price ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="0.00"
                  />
                </div>
                {errors.purchase_price && (
                  <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.purchase_price}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purchase Date *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={formData.purchase_date}
                    onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })}
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                      errors.purchase_date ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                </div>
                {errors.purchase_date && (
                  <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.purchase_date}
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Percent className="w-5 h-5 text-indigo-600" />
                Depreciation Rates per Year (%)
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Specify different depreciation rates for each of the first 5 years. After year 5, no additional depreciation is applied.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { key: 'year1_rate', label: 'Year 1' },
                  { key: 'year2_rate', label: 'Year 2' },
                  { key: 'year3_rate', label: 'Year 3' },
                  { key: 'year4_rate', label: 'Year 4' },
                  { key: 'year5_rate', label: 'Year 5' },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {label} *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={formData[key as keyof typeof formData]}
                        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                        className={`w-full pr-8 pl-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                          errors[key] ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="0.00"
                      />
                      <Percent className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    </div>
                    {errors[key] && (
                      <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors[key]}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <strong>Example:</strong> Year 1: 20%, Year 2: 20%, Year 3: 15%, Year 4: 10%, Year 5: 5%
                </p>
                <p className="text-xs text-blue-700 mt-1">
                  Common patterns: Vehicles (25%, 20%, 15%, 10%, 5%), Office Equipment (20% each year), Buildings (2-4% each year)
                </p>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-emerald-600" />
                Tax Return / Deduction (Optional)
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                If this asset qualifies for tax deductions or returns, enable this option and specify the percentage.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="tax_return_eligible"
                    checked={formData.tax_return_eligible}
                    onChange={(e) => setFormData({
                      ...formData,
                      tax_return_eligible: e.target.checked,
                      tax_return_percentage: e.target.checked ? formData.tax_return_percentage : ''
                    })}
                    className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-2 focus:ring-emerald-500"
                  />
                  <label htmlFor="tax_return_eligible" className="text-sm font-medium text-gray-700">
                    This asset is eligible for tax return/deduction
                  </label>
                </div>

                {formData.tax_return_eligible && (
                  <div className="ml-7 space-y-4">
                    <div className="max-w-xs">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tax Return Percentage (%)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          value={formData.tax_return_percentage}
                          onChange={(e) => setFormData({ ...formData, tax_return_percentage: e.target.value })}
                          className={`w-full pr-8 pl-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                            errors.tax_return_percentage ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder="0.00"
                        />
                        <Percent className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      </div>
                      {errors.tax_return_percentage && (
                        <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.tax_return_percentage}
                        </p>
                      )}
                    </div>

                    {formData.purchase_price && formData.tax_return_percentage && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                        <p className="text-sm text-emerald-900">
                          <strong>Tax Return Amount:</strong>{' '}
                          {formatCurrency(
                            parseFloat(formData.purchase_price) * (parseFloat(formData.tax_return_percentage) / 100)
                          )}
                        </p>
                        <p className="text-xs text-emerald-700 mt-1">
                          This is the estimated amount you can claim as a tax deduction
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Investment Relief - First Year (Optional)
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Specify the percentage of investment relief available in the first year for qualifying capital expenditure.
              </p>

              <div className="max-w-xs">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Investment Relief Percentage (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formData.investment_relief_percentage}
                    onChange={(e) => setFormData({ ...formData, investment_relief_percentage: e.target.value })}
                    className={`w-full pr-8 pl-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.investment_relief_percentage ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="0.00"
                  />
                  <Percent className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
                {errors.investment_relief_percentage && (
                  <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.investment_relief_percentage}
                  </p>
                )}
              </div>

              {formData.purchase_price && formData.investment_relief_percentage && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg max-w-lg">
                  <p className="text-sm text-blue-900">
                    <strong>First Year Investment Relief:</strong>{' '}
                    {formatCurrency(
                      parseFloat(formData.purchase_price) * (parseFloat(formData.investment_relief_percentage) / 100)
                    )}
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    This one-time relief can be claimed in the year of purchase for qualifying capital investments
                  </p>
                </div>
              )}

              <div className="mt-6 border border-gray-300 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowVehicleReliefNote(!showVehicleReliefNote)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Info className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-gray-900">Investment Relief – Note for Vehicles</span>
                  </div>
                  {showVehicleReliefNote ? (
                    <ChevronUp className="w-5 h-5 text-gray-600" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-600" />
                  )}
                </button>

                {showVehicleReliefNote && (
                  <div className="p-4 bg-white space-y-4">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                        <h4 className="font-semibold text-gray-900">Eligible:</h4>
                      </div>
                      <ul className="ml-7 space-y-2 text-sm text-gray-700">
                        <li className="flex items-start gap-2">
                          <span className="text-green-600 mt-0.5">•</span>
                          <span>100% electric vehicles (BEV) used for business purposes</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-green-600 mt-0.5">•</span>
                          <span>Other business assets as defined by law</span>
                        </li>
                      </ul>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <XCircle className="w-5 h-5 text-red-600" />
                        <h4 className="font-semibold text-gray-900">Not Eligible:</h4>
                      </div>
                      <ul className="ml-7 space-y-2 text-sm text-gray-700">
                        <li className="flex items-start gap-2">
                          <span className="text-red-600 mt-0.5">•</span>
                          <span>Diesel or petrol vehicles</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-red-600 mt-0.5">•</span>
                          <span>Most hybrid vehicles (unless low-emission and law specifies)</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-red-600 mt-0.5">•</span>
                          <span>Assets not used for business purposes</span>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-gray-200">
                      <div className="flex items-center gap-2 mb-3">
                        <AlertCircle className="w-5 h-5 text-blue-600" />
                        <h4 className="font-semibold text-gray-900">Important Clarifications:</h4>
                      </div>
                      <ul className="ml-7 space-y-2 text-sm text-gray-700">
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-0.5">•</span>
                          <span>Investment Relief does not reduce the asset's book value</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-0.5">•</span>
                          <span>Depreciation is calculated from the full acquisition cost, independent of Investment Relief</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-blue-600 mt-0.5">•</span>
                          <span>Investment Relief is a tax allowance only, claimed in the year of purchase</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {formData.purchase_price && formData.year1_rate && formData.year2_rate && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-indigo-900 mb-3">Depreciation Preview</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                  {[
                    { year: 1, rate: formData.year1_rate },
                    { year: 2, rate: formData.year2_rate },
                    { year: 3, rate: formData.year3_rate },
                    { year: 4, rate: formData.year4_rate },
                    { year: 5, rate: formData.year5_rate },
                  ].map(({ year, rate }) => {
                    const price = parseFloat(formData.purchase_price);
                    const rateVal = parseFloat(rate as string);
                    if (isNaN(price) || isNaN(rateVal)) return null;

                    let cumulativeRate = 0;
                    for (let i = 1; i <= year; i++) {
                      const yearRate = parseFloat(formData[`year${i}_rate` as keyof typeof formData] as string || '0');
                      cumulativeRate += yearRate;
                    }

                    const valueAfterYear = price * (1 - cumulativeRate / 100);

                    return (
                      <div key={year} className="bg-white rounded p-2 border border-indigo-100">
                        <p className="text-indigo-600 font-medium text-xs">After Year {year}</p>
                        <p className="text-indigo-900 font-bold text-sm">
                          {formatCurrency(Math.max(0, valueAfterYear))}
                        </p>
                        <p className="text-indigo-600 text-xs">-{rateVal}%</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Save className="w-4 h-4" />
                {editingAsset ? 'Update Asset' : 'Save Asset'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {assets.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 text-center py-12">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No assets found</p>
          <p className="text-gray-500 text-sm mt-2">Start by adding your first fixed asset</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900">{t.yourAssets}</h2>
            {assets.map((asset) => {
              const currentValue = calculateCurrentValue(asset);
              const depreciationAmount = asset.purchase_price - currentValue;
              const depreciationPercentage = (depreciationAmount / asset.purchase_price) * 100;
              const taxReturn = calculateTaxReturn(asset);
              const investmentRelief = calculateInvestmentRelief(asset);

              return (
                <div
                  key={asset.id}
                  className={`bg-white rounded-xl shadow-sm border-2 transition-all cursor-pointer ${
                    selectedAsset?.id === asset.id
                      ? 'border-indigo-500'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                  onClick={() => setSelectedAsset(asset)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900">{asset.asset_name}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {t.purchased} {new Date(asset.purchase_date).toLocaleDateString()}
                        </p>
                        <div className="flex gap-2 mt-2">
                          {asset.tax_return_eligible && (
                            <div className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded">
                              <Receipt className="w-3 h-3" />
                              {t.taxDeductible}
                            </div>
                          )}
                          {investmentRelief > 0 && (
                            <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                              <TrendingUp className="w-3 h-3" />
                              {t.investmentRelief}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowInvestmentReliefNote(true);
                                }}
                                className="ml-1 hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                                title="Learn more about investment relief"
                              >
                                <Info className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEdit(asset);
                          }}
                          className="text-indigo-600 hover:text-indigo-700 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(asset.id);
                          }}
                          className="text-red-600 hover:text-red-700 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-gray-600">{t.purchasePrice}</p>
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(asset.purchase_price)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">{t.currentValue}</p>
                        <p className="text-lg font-bold text-green-600">{formatCurrency(currentValue)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">{t.year5Depreciation}</p>
                        <p className="text-sm font-semibold text-gray-700">
                          {[asset.year1_rate, asset.year2_rate, asset.year3_rate, asset.year4_rate, asset.year5_rate].join('%, ')}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600">{t.depreciated}</p>
                        <p className="text-sm font-semibold text-red-600">-{formatCurrency(depreciationAmount)}</p>
                      </div>
                      {(taxReturn > 0 || investmentRelief > 0) && (
                        <div className="col-span-2 pt-2 border-t border-gray-100">
                          {taxReturn > 0 && (
                            <div className="mb-2">
                              <p className="text-xs text-gray-600">{t.taxReturnAmount}</p>
                              <p className="text-base font-bold text-emerald-600">{formatCurrency(taxReturn)}</p>
                              <p className="text-xs text-gray-500">
                                {asset.tax_return_percentage}% {t.ofPurchasePrice}
                              </p>
                            </div>
                          )}
                          {investmentRelief > 0 && (
                            <div>
                              <p className="text-xs text-gray-600">{t.investmentReliefYear1}</p>
                              <p className="text-base font-bold text-blue-600">{formatCurrency(investmentRelief)}</p>
                              <p className="text-xs text-gray-500">
                                {asset.investment_relief_percentage}% {t.firstYearReliefSmall}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>{t.depreciationProgress}</span>
                        <span>{depreciationPercentage.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 h-3 rounded-full transition-all"
                          style={{ width: `${Math.min(depreciationPercentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedAsset && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-indigo-600" />
                <h2 className="text-xl font-bold text-gray-900">Depreciation Schedule</h2>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">{selectedAsset.asset_name}</h3>

                <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-xs text-gray-600 mb-1">Purchase Price</p>
                    <p className="text-sm font-bold text-gray-900">{formatCurrency(selectedAsset.purchase_price)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-600 mb-1">Total 5-Year Depr.</p>
                    <p className="text-sm font-bold text-red-600">
                      {(selectedAsset.year1_rate + selectedAsset.year2_rate + selectedAsset.year3_rate + selectedAsset.year4_rate + selectedAsset.year5_rate).toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-600 mb-1">Current Value</p>
                    <p className="text-sm font-bold text-green-600">
                      {formatCurrency(calculateCurrentValue(selectedAsset))}
                    </p>
                  </div>
                </div>

                {selectedAsset.tax_return_eligible && (
                  <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Receipt className="w-5 h-5 text-emerald-600" />
                      <h4 className="text-sm font-semibold text-emerald-900">Tax Return Information</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-emerald-700">Deduction Percentage</p>
                        <p className="text-lg font-bold text-emerald-900">
                          {selectedAsset.tax_return_percentage}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-emerald-700">Deduction Amount</p>
                        <p className="text-lg font-bold text-emerald-900">
                          {formatCurrency(calculateTaxReturn(selectedAsset))}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {calculateInvestmentRelief(selectedAsset) > 0 && (
                  <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        <h4 className="text-sm font-semibold text-blue-900">Investment Relief - First Year</h4>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowInvestmentReliefNote(true);
                        }}
                        className="text-blue-600 hover:bg-blue-100 rounded-full p-1 transition-colors"
                        title="Learn more about investment relief"
                      >
                        <Info className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-blue-700">Relief Percentage</p>
                        <p className="text-lg font-bold text-blue-900">
                          {selectedAsset.investment_relief_percentage}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-blue-700">Relief Amount</p>
                        <p className="text-lg font-bold text-blue-900">
                          {formatCurrency(calculateInvestmentRelief(selectedAsset))}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Year</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Rate</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Depr. Amount</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Cumulative</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Book Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {calculateDepreciationSchedule(selectedAsset).map((row) => (
                        <tr key={row.year} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-900">{row.yearLabel}</td>
                          <td className="px-4 py-3 text-center font-semibold text-indigo-600">
                            {row.depreciationRate.toFixed(1)}%
                          </td>
                          <td className="px-4 py-3 text-right text-red-600 font-medium">
                            -{formatCurrency(row.annualDepreciation)}
                          </td>
                          <td className="px-4 py-3 text-right text-gray-700">
                            {formatCurrency(row.cumulativeDepreciation)}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-green-600">
                            {formatCurrency(row.bookValue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {showInvestmentReliefNote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setShowInvestmentReliefNote(false)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Info className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Investment Allowance and Depreciation</h3>
              </div>
              <button
                onClick={() => setShowInvestmentReliefNote(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4 text-gray-700">
              <p className="leading-relaxed">
                For the fixed asset (electric vehicle), an <strong>investment tax allowance of 40%</strong> of the acquisition cost was claimed in the year of purchase, in accordance with the <strong>Corporate Income Tax Act (ZDDPO-2)</strong>.
              </p>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                <p className="font-semibold text-blue-900 mb-2">Important Note:</p>
                <p className="text-blue-800">
                  The investment allowance does not affect the acquisition cost of the fixed asset nor the depreciation base.
                </p>
              </div>

              <p className="leading-relaxed">
                Depreciation is calculated using the <strong>straight-line method</strong> at a rate of <strong>20% per year</strong> based on the full acquisition cost of the fixed asset.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowInvestmentReliefNote(false)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
