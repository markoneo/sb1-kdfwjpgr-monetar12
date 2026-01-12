import { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabase';
import type { Company, Vehicle, Employee, KmExpense, TravelOrder, VehicleType } from '../lib/types';
import { exportTravelOrderToPDF } from '../lib/exportPdf';

declare global {
  interface Window {
    google: any;
  }
}
import {
  Building2,
  Car,
  Users,
  Euro,
  FileText,
  Plus,
  Edit2,
  Trash2,
  X,
  Save,
  Calendar,
  MapPin,
  Gauge,
  AlertCircle,
  Settings,
  Download,
  Languages
} from 'lucide-react';

type Tab = 'orders' | 'setup';
type SetupTab = 'companies' | 'vehicles' | 'employees' | 'expenses';
type Language = 'en' | 'sl';

const translations = {
  en: {
    title: 'Daily Travel Orders',
    subtitle: 'Manage business travel and calculate reimbursements',
    newTravelOrder: 'New Travel Order',
    travelOrders: 'Travel Orders',
    setup: 'Setup',
    travelOrder: 'TRAVEL ORDER',
    issueDate: 'Issue Date',
    tripDate: 'Trip Date',
    travelerInformation: 'TRAVELER INFORMATION',
    employeeName: 'Employee Name',
    idNumber: 'ID Number',
    jobTitle: 'Job Title',
    companyInformation: 'COMPANY INFORMATION',
    companyName: 'Company Name',
    address: 'Address',
    taxId: 'Tax ID',
    vehicleInformation: 'VEHICLE INFORMATION',
    vehicle: 'Vehicle',
    licensePlate: 'License Plate',
    type: 'Type',
    routeInformation: 'ROUTE INFORMATION',
    startingPoint: 'Starting Point',
    destination: 'Destination',
    returnVia: 'Return via',
    route: 'Route',
    purpose: 'Purpose',
    odometerStart: 'Odometer Start (km)',
    odometerEnd: 'Odometer End (km)',
    totalDistance: 'Total Distance (km)',
    expenseCalculation: 'EXPENSE CALCULATION',
    ratePerKm: 'Rate per km',
    kilometerAmount: 'Kilometer Amount',
    totalAmount: 'TOTAL AMOUNT',
    company: 'Company',
    order: 'Order',
    edit: 'Edit travel order',
    delete: 'Delete travel order',
    download: 'Download PDF',
    deleteConfirm: 'Are you sure you want to delete travel order',
    travelExpensesSummary: 'Travel Expenses Summary',
    totalAllTime: 'Total (All Time)',
    thisMonth: 'This Month',
    thisYear: 'This Year',
    private: 'private',
    company_vehicle: 'company',
  },
  sl: {
    title: 'Potni Nalogi',
    subtitle: 'Upravljajte poslovna potovanja in izračunajte povračila',
    newTravelOrder: 'Nov Potni Nalog',
    travelOrders: 'Potni Nalogi',
    setup: 'Nastavitve',
    travelOrder: 'POTNI NALOG',
    issueDate: 'Datum Izdaje',
    tripDate: 'Datum Potovanja',
    travelerInformation: 'PODATKI O POTNIKU',
    employeeName: 'Ime Zaposlenega',
    idNumber: 'Davčna Številka',
    jobTitle: 'Delovno Mesto',
    companyInformation: 'PODATKI O PODJETJU',
    companyName: 'Ime Podjetja',
    address: 'Naslov',
    taxId: 'Davčna Številka',
    vehicleInformation: 'PODATKI O VOZILU',
    vehicle: 'Vozilo',
    licensePlate: 'Registrska Tablica',
    type: 'Tip',
    routeInformation: 'PODATKI O POTI',
    startingPoint: 'Začetna Točka',
    destination: 'Cilj',
    returnVia: 'Vrnitev Preko',
    route: 'Pot',
    purpose: 'Namen',
    odometerStart: 'Začetno Stanje (km)',
    odometerEnd: 'Končno Stanje (km)',
    totalDistance: 'Skupna Razdalja (km)',
    expenseCalculation: 'IZRAČUN STROŠKOV',
    ratePerKm: 'Cena na km',
    kilometerAmount: 'Kilometrina',
    totalAmount: 'SKUPNI ZNESEK',
    company: 'Podjetje',
    order: 'Nalog',
    edit: 'Uredi potni nalog',
    delete: 'Izbriši potni nalog',
    download: 'Prenesi PDF',
    deleteConfirm: 'Ali ste prepričani, da želite izbrisati potni nalog',
    travelExpensesSummary: 'Povzetek Potnih Stroškov',
    totalAllTime: 'Skupaj (Vse Obdobje)',
    thisMonth: 'Ta Mesec',
    thisYear: 'Letos',
    private: 'lastno',
    company_vehicle: 'službeno',
  }
};

export default function TravelOrders() {
  const [activeTab, setActiveTab] = useState<Tab>('orders');
  const [setupTab, setSetupTab] = useState<SetupTab>('companies');
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('travelOrderLanguage');
    return (saved === 'sl' ? 'sl' : 'en') as Language;
  });

  const [companies, setCompanies] = useState<Company[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [kmExpenses, setKmExpenses] = useState<KmExpense[]>([]);
  const [travelOrders, setTravelOrders] = useState<TravelOrder[]>([]);

  const [showOrderForm, setShowOrderForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState<TravelOrder | null>(null);

  const [orderForm, setOrderForm] = useState({
    company_id: '',
    employee_id: '',
    vehicle_id: '',
    travel_order_number: '',
    date_issue: new Date().toISOString().split('T')[0],
    date_trip: '',
    route_from: '',
    route_to: '',
    route_return: '',
    purpose: '',
    odometer_start: '',
    odometer_end: '',
    total_distance: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await Promise.all([
        loadCompanies(),
        loadVehicles(),
        loadEmployees(),
        loadKmExpenses(),
        loadTravelOrders(),
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCompanies = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('user_id', user.id)
      .order('company_name');

    if (error) throw error;
    setCompanies(data || []);
  };

  const loadVehicles = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .eq('user_id', user.id)
      .order('make_model');

    if (error) throw error;
    setVehicles(data || []);
  };

  const loadEmployees = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('user_id', user.id)
      .order('full_name');

    if (error) throw error;
    setEmployees(data || []);
  };

  const loadKmExpenses = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('km_expenses')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setKmExpenses(data || []);
  };

  const loadTravelOrders = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('travel_orders')
      .select('*')
      .eq('user_id', user.id)
      .order('date_trip', { ascending: false });

    if (error) throw error;
    setTravelOrders(data || []);
  };

  const validateOrderForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!orderForm.company_id) newErrors.company_id = 'Company is required';
    if (!orderForm.employee_id) newErrors.employee_id = 'Employee is required';
    if (!orderForm.vehicle_id) newErrors.vehicle_id = 'Vehicle is required';
    if (!orderForm.travel_order_number || !orderForm.travel_order_number.trim()) newErrors.travel_order_number = 'Travel order number is required';
    if (!orderForm.date_trip) newErrors.date_trip = 'Trip date is required';
    if (!orderForm.route_from || !orderForm.route_from.trim()) newErrors.route_from = 'Route from is required';
    if (!orderForm.route_to || !orderForm.route_to.trim()) newErrors.route_to = 'Route to is required';
    if (!orderForm.purpose || !orderForm.purpose.trim()) newErrors.purpose = 'Purpose is required';

    const odometerStart = parseFloat(orderForm.odometer_start);
    if (!orderForm.odometer_start || isNaN(odometerStart) || odometerStart < 0) {
      newErrors.odometer_start = 'Valid odometer start is required';
    }

    const odometerEnd = parseFloat(orderForm.odometer_end);
    if (!orderForm.odometer_end || isNaN(odometerEnd) || odometerEnd < 0) {
      newErrors.odometer_end = 'Valid odometer end is required';
    }

    if (odometerEnd <= odometerStart) {
      newErrors.odometer_end = 'Odometer end must be greater than start';
    }

    const totalDistance = parseFloat(orderForm.total_distance);
    if (!orderForm.total_distance || isNaN(totalDistance) || totalDistance <= 0) {
      newErrors.total_distance = 'Valid total distance is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveOrder = async () => {
    if (!validateOrderForm()) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const activeRate = kmExpenses.find(e => e.is_active);
      if (!activeRate) {
        alert('Please set an active km expense rate first');
        return;
      }

      const totalDistance = parseFloat(orderForm.total_distance);
      const kmAmount = totalDistance * activeRate.rate_per_km;

      const orderData = {
        user_id: user.id,
        company_id: orderForm.company_id,
        employee_id: orderForm.employee_id,
        vehicle_id: orderForm.vehicle_id,
        travel_order_number: orderForm.travel_order_number.trim(),
        date_issue: orderForm.date_issue,
        date_trip: orderForm.date_trip,
        route_from: orderForm.route_from.trim(),
        route_to: orderForm.route_to.trim(),
        route_return: (orderForm.route_return && orderForm.route_return.trim()) || null,
        purpose: orderForm.purpose.trim(),
        odometer_start: parseFloat(orderForm.odometer_start),
        odometer_end: parseFloat(orderForm.odometer_end),
        total_distance: totalDistance,
        km_rate: activeRate.rate_per_km,
        km_amount: kmAmount,
        total_amount: kmAmount,
      };

      if (editingOrder) {
        const { error } = await supabase
          .from('travel_orders')
          .update(orderData)
          .eq('id', editingOrder.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('travel_orders')
          .insert(orderData);

        if (error) throw error;
      }

      await loadTravelOrders();
      resetOrderForm();
    } catch (error) {
      console.error('Error saving travel order:', error);
      alert('Failed to save travel order');
    }
  };

  const resetOrderForm = () => {
    setOrderForm({
      company_id: '',
      employee_id: '',
      vehicle_id: '',
      travel_order_number: '',
      date_issue: new Date().toISOString().split('T')[0],
      date_trip: '',
      route_from: '',
      route_to: '',
      route_return: '',
      purpose: '',
      odometer_start: '',
      odometer_end: '',
      total_distance: '',
    });
    setEditingOrder(null);
    setShowOrderForm(false);
    setErrors({});
  };

  const handleEditOrder = (order: TravelOrder) => {
    setEditingOrder(order);
    setOrderForm({
      company_id: order.company_id,
      employee_id: order.employee_id,
      vehicle_id: order.vehicle_id,
      travel_order_number: order.travel_order_number,
      date_issue: order.date_issue,
      date_trip: order.date_trip,
      route_from: order.route_from,
      route_to: order.route_to,
      route_return: order.route_return || '',
      purpose: order.purpose,
      odometer_start: order.odometer_start.toString(),
      odometer_end: order.odometer_end.toString(),
      total_distance: order.total_distance.toString(),
    });
    setShowOrderForm(true);
  };

  const handleDeleteOrder = async (order: TravelOrder) => {
    const t = translations[language];
    if (!confirm(`${t.deleteConfirm} #${order.travel_order_number}?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('travel_orders')
        .delete()
        .eq('id', order.id);

      if (error) throw error;

      await loadTravelOrders();
      console.log('Travel order deleted successfully');
    } catch (error) {
      console.error('Error deleting travel order:', error);
      alert('Failed to delete travel order');
    }
  };

  const toggleLanguage = () => {
    const newLang: Language = language === 'en' ? 'sl' : 'en';
    setLanguage(newLang);
    localStorage.setItem('travelOrderLanguage', newLang);
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-EU', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const t = translations[language];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t.title}</h1>
          <p className="text-gray-600 mt-2">{t.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            title={language === 'en' ? 'Switch to Slovenian' : 'Preklopi na angleščino'}
          >
            <Languages className="w-4 h-4" />
            <span className="text-sm font-medium">{language === 'en' ? 'EN' : 'SL'}</span>
          </button>
          {activeTab === 'orders' && (
            <button
              onClick={() => setShowOrderForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              {t.newTravelOrder}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'orders'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-5 h-5" />
              {t.travelOrders}
            </button>
            <button
              onClick={() => setActiveTab('setup')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                activeTab === 'setup'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Settings className="w-5 h-5" />
              Setup
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'orders' ? (
            <OrdersTab
              travelOrders={travelOrders}
              companies={companies}
              employees={employees}
              vehicles={vehicles}
              showOrderForm={showOrderForm}
              orderForm={orderForm}
              setOrderForm={setOrderForm}
              errors={errors}
              kmExpenses={kmExpenses}
              handleSaveOrder={handleSaveOrder}
              resetOrderForm={resetOrderForm}
              formatCurrency={formatCurrency}
              editingOrder={editingOrder}
              handleEditOrder={handleEditOrder}
              handleDeleteOrder={handleDeleteOrder}
              language={language}
            />
          ) : (
            <SetupTab
              setupTab={setupTab}
              setSetupTab={setSetupTab}
              companies={companies}
              vehicles={vehicles}
              employees={employees}
              kmExpenses={kmExpenses}
              loadCompanies={loadCompanies}
              loadVehicles={loadVehicles}
              loadEmployees={loadEmployees}
              loadKmExpenses={loadKmExpenses}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function OrdersTab({
  travelOrders,
  companies,
  employees,
  vehicles,
  showOrderForm,
  orderForm,
  setOrderForm,
  errors,
  kmExpenses,
  handleSaveOrder,
  resetOrderForm,
  formatCurrency,
  editingOrder,
  handleEditOrder,
  handleDeleteOrder,
  language,
}: {
  travelOrders: TravelOrder[];
  companies: Company[];
  employees: Employee[];
  vehicles: Vehicle[];
  showOrderForm: boolean;
  orderForm: any;
  setOrderForm: any;
  errors: Record<string, string>;
  kmExpenses: KmExpense[];
  handleSaveOrder: () => void;
  resetOrderForm: () => void;
  formatCurrency: (amount: number) => string;
  editingOrder: TravelOrder | null;
  handleEditOrder: (order: TravelOrder) => void;
  handleDeleteOrder: (order: TravelOrder) => void;
  language: Language;
}) {
  const t = translations[language];
  const activeRate = kmExpenses.find(e => e.is_active);
  const totalDistance = parseFloat(orderForm.total_distance) || 0;
  const kmAmount = activeRate ? totalDistance * activeRate.rate_per_km : 0;

  const routeFromRef = useRef<HTMLInputElement>(null);
  const routeToRef = useRef<HTMLInputElement>(null);
  const routeReturnRef = useRef<HTMLInputElement>(null);

  const [calculating, setCalculating] = useState(false);

  const handleDownloadPDF = async (order: TravelOrder) => {
    try {
      const company = companies.find(c => c.id === order.company_id);
      const employee = employees.find(e => e.id === order.employee_id);
      const vehicle = vehicles.find(v => v.id === order.vehicle_id);

      await exportTravelOrderToPDF({
        travelOrder: order,
        company,
        language,
        employee,
        vehicle
      });
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  useEffect(() => {
    if (!showOrderForm || !window.google) return;

    const initAutocomplete = (inputRef: React.RefObject<HTMLInputElement>, field: string) => {
      if (!inputRef.current) return;

      const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
        types: ['geocode']
      });

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (place.formatted_address) {
          setOrderForm((prev: any) => ({
            ...prev,
            [field]: place.formatted_address
          }));
        }
      });
    };

    initAutocomplete(routeFromRef, 'route_from');
    initAutocomplete(routeToRef, 'route_to');
    initAutocomplete(routeReturnRef, 'route_return');
  }, [showOrderForm]);

  useEffect(() => {
    if (orderForm.route_from && orderForm.route_to && !calculating) {
      calculateDistance();
    }
  }, [orderForm.route_from, orderForm.route_to, orderForm.route_return]);

  useEffect(() => {
    const odometerStart = parseFloat(orderForm.odometer_start);
    const totalDistance = parseFloat(orderForm.total_distance);

    if (!isNaN(odometerStart) && odometerStart >= 0 && !isNaN(totalDistance) && totalDistance > 0) {
      const calculatedEnd = odometerStart + totalDistance;
      if (orderForm.odometer_end !== calculatedEnd.toString()) {
        setOrderForm((prev: any) => ({
          ...prev,
          odometer_end: calculatedEnd.toFixed(0)
        }));
      }
    }
  }, [orderForm.odometer_start, orderForm.total_distance]);

  const calculateDistance = async () => {
    if (!orderForm.route_from || !orderForm.route_to || !window.google) return;

    setCalculating(true);

    try {
      const service = new window.google.maps.DistanceMatrixService();
      let totalKm = 0;

      if (orderForm.route_return) {
        const waypoints = [orderForm.route_from, orderForm.route_to, orderForm.route_return, orderForm.route_from];
        let segmentsCompleted = 0;
        let hasError = false;

        for (let i = 0; i < waypoints.length - 1; i++) {
          const request = {
            origins: [waypoints[i]],
            destinations: [waypoints[i + 1]],
            travelMode: window.google.maps.TravelMode.DRIVING,
            unitSystem: window.google.maps.UnitSystem.METRIC,
          };

          await new Promise<void>((resolve) => {
            service.getDistanceMatrix(request, (response: any, status: any) => {
              if (status === 'OK' && response.rows[0].elements[0].status === 'OK') {
                totalKm += response.rows[0].elements[0].distance.value / 1000;
                segmentsCompleted++;
              } else {
                hasError = true;
              }
              resolve();
            });
          });

          if (hasError) break;
        }

        if (!hasError && segmentsCompleted === waypoints.length - 1) {
          setOrderForm((prev: any) => ({
            ...prev,
            total_distance: totalKm.toFixed(2)
          }));
        } else {
          console.error('Distance calculation failed for one or more segments');
        }
      } else {
        const request = {
          origins: [orderForm.route_from],
          destinations: [orderForm.route_to],
          travelMode: window.google.maps.TravelMode.DRIVING,
          unitSystem: window.google.maps.UnitSystem.METRIC,
        };

        service.getDistanceMatrix(request, (response: any, status: any) => {
          if (status === 'OK' && response.rows[0].elements[0].status === 'OK') {
            totalKm = response.rows[0].elements[0].distance.value / 1000;
            setOrderForm((prev: any) => ({
              ...prev,
              total_distance: totalKm.toFixed(2)
            }));
          } else {
            console.error('Distance calculation failed:', status);
          }
        });
      }

      setCalculating(false);
    } catch (error) {
      console.error('Error calculating distance:', error);
      setCalculating(false);
    }
  };

  if (showOrderForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {editingOrder ? 'Edit Travel Order' : 'New Travel Order'}
          </h2>
          <button
            onClick={resetOrderForm}
            className="text-gray-600 hover:text-gray-900"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company *
                </label>
                <select
                  value={orderForm.company_id}
                  onChange={(e) => setOrderForm({ ...orderForm, company_id: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.company_id ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select company</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.company_name}
                    </option>
                  ))}
                </select>
                {errors.company_id && (
                  <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.company_id}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Travel Order No. *
                </label>
                <input
                  type="text"
                  value={orderForm.travel_order_number}
                  onChange={(e) => setOrderForm({ ...orderForm, travel_order_number: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.travel_order_number ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="TO-2025-001"
                />
                {errors.travel_order_number && (
                  <p className="text-red-600 text-sm mt-1">{errors.travel_order_number}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Issue *
                </label>
                <input
                  type="date"
                  value={orderForm.date_issue}
                  onChange={(e) => setOrderForm({ ...orderForm, date_issue: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Details</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Employee *
              </label>
              <select
                value={orderForm.employee_id}
                onChange={(e) => setOrderForm({ ...orderForm, employee_id: e.target.value })}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.employee_id ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select employee</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.full_name} - {employee.job_title}
                  </option>
                ))}
              </select>
              {errors.employee_id && (
                <p className="text-red-600 text-sm mt-1">{errors.employee_id}</p>
              )}
            </div>
          </div>

          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Trip Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Trip *
                </label>
                <input
                  type="date"
                  value={orderForm.date_trip}
                  onChange={(e) => setOrderForm({ ...orderForm, date_trip: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.date_trip ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.date_trip && (
                  <p className="text-red-600 text-sm mt-1">{errors.date_trip}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Route From * {calculating && <span className="text-blue-600 text-xs">(Calculating distance...)</span>}
                </label>
                <input
                  ref={routeFromRef}
                  type="text"
                  value={orderForm.route_from}
                  onChange={(e) => setOrderForm({ ...orderForm, route_from: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.route_from ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Start typing address..."
                />
                {errors.route_from && (
                  <p className="text-red-600 text-sm mt-1">{errors.route_from}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Route To *
                </label>
                <input
                  ref={routeToRef}
                  type="text"
                  value={orderForm.route_to}
                  onChange={(e) => setOrderForm({ ...orderForm, route_to: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.route_to ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Start typing destination..."
                />
                {errors.route_to && (
                  <p className="text-red-600 text-sm mt-1">{errors.route_to}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Return Route (Optional)
                </label>
                <input
                  ref={routeReturnRef}
                  type="text"
                  value={orderForm.route_return}
                  onChange={(e) => setOrderForm({ ...orderForm, route_return: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Start typing return location..."
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purpose of Trip *
                </label>
                <textarea
                  value={orderForm.purpose}
                  onChange={(e) => setOrderForm({ ...orderForm, purpose: e.target.value })}
                  rows={3}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.purpose ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter purpose of business trip"
                />
                {errors.purpose && (
                  <p className="text-red-600 text-sm mt-1">{errors.purpose}</p>
                )}
              </div>
            </div>
          </div>

          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vehicle *
              </label>
              <select
                value={orderForm.vehicle_id}
                onChange={(e) => setOrderForm({ ...orderForm, vehicle_id: e.target.value })}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                  errors.vehicle_id ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select vehicle</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.make_model} - {vehicle.license_plate} ({vehicle.vehicle_type})
                  </option>
                ))}
              </select>
              {errors.vehicle_id && (
                <p className="text-red-600 text-sm mt-1">{errors.vehicle_id}</p>
              )}
            </div>
          </div>

          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Mileage</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Odometer Start (km) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={orderForm.odometer_start}
                  onChange={(e) => setOrderForm({ ...orderForm, odometer_start: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.odometer_start ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
                {errors.odometer_start && (
                  <p className="text-red-600 text-sm mt-1">{errors.odometer_start}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Odometer End (km) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={orderForm.odometer_end}
                  onChange={(e) => setOrderForm({ ...orderForm, odometer_end: e.target.value })}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                    errors.odometer_end ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
                {errors.odometer_end && (
                  <p className="text-red-600 text-sm mt-1">{errors.odometer_end}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Distance (km) * <span className="text-xs text-blue-600">(Auto-calculated from route)</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={orderForm.total_distance}
                  readOnly
                  className={`w-full px-4 py-2 border rounded-lg bg-gray-50 cursor-not-allowed ${
                    errors.total_distance ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Distance will be calculated automatically"
                />
                {errors.total_distance && (
                  <p className="text-red-600 text-sm mt-1">{errors.total_distance}</p>
                )}
                <p className="text-xs text-gray-600 mt-1">
                  Select addresses above to automatically calculate distance
                </p>
              </div>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-indigo-900 mb-4">Expenses & Total</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-indigo-700 mb-1">KM Rate (€/km)</p>
                <p className="text-2xl font-bold text-indigo-900">
                  {activeRate ? formatCurrency(activeRate.rate_per_km) : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-indigo-700 mb-1">KM Amount</p>
                <p className="text-2xl font-bold text-indigo-900">
                  {formatCurrency(kmAmount)}
                </p>
              </div>
              <div>
                <p className="text-sm text-indigo-700 mb-1">Total Amount</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {formatCurrency(kmAmount)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSaveOrder}
              className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Save className="w-4 h-4" />
              {editingOrder ? 'Update Travel Order' : 'Save Travel Order'}
            </button>
            <button
              onClick={resetOrderForm}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (travelOrders.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600 text-lg">No travel orders found</p>
        <p className="text-gray-500 text-sm mt-2">Create your first travel order to get started</p>
      </div>
    );
  }

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const totalExpenses = travelOrders.reduce((sum, order) => sum + order.total_amount, 0);
  const totalDistanceAll = travelOrders.reduce((sum, order) => sum + order.total_distance, 0);

  const monthlyExpenses = travelOrders
    .filter(order => {
      const orderDate = new Date(order.date_trip);
      return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
    })
    .reduce((sum, order) => sum + order.total_amount, 0);

  const monthlyDistance = travelOrders
    .filter(order => {
      const orderDate = new Date(order.date_trip);
      return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
    })
    .reduce((sum, order) => sum + order.total_distance, 0);

  const yearlyExpenses = travelOrders
    .filter(order => {
      const orderDate = new Date(order.date_trip);
      return orderDate.getFullYear() === currentYear;
    })
    .reduce((sum, order) => sum + order.total_amount, 0);

  const yearlyDistance = travelOrders
    .filter(order => {
      const orderDate = new Date(order.date_trip);
      return orderDate.getFullYear() === currentYear;
    })
    .reduce((sum, order) => sum + order.total_distance, 0);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-200 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">{t.travelExpensesSummary}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <p className="text-sm text-gray-600 mb-1">{t.totalAllTime}</p>
            <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalExpenses)}</p>
            <p className="text-sm text-gray-500 mt-1">{totalDistanceAll.toFixed(2)} km</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <p className="text-sm text-gray-600 mb-1">{t.thisMonth}</p>
            <p className="text-2xl font-bold text-emerald-600">{formatCurrency(monthlyExpenses)}</p>
            <p className="text-sm text-gray-500 mt-1">{monthlyDistance.toFixed(2)} km</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <p className="text-sm text-gray-600 mb-1">{t.thisYear} ({currentYear})</p>
            <p className="text-2xl font-bold text-cyan-600">{formatCurrency(yearlyExpenses)}</p>
            <p className="text-sm text-gray-500 mt-1">{yearlyDistance.toFixed(2)} km</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {travelOrders.map((order) => {
        const company = companies.find(c => c.id === order.company_id);
        const employee = employees.find(e => e.id === order.employee_id);
        const vehicle = vehicles.find(v => v.id === order.vehicle_id);

        return (
          <div key={order.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:border-indigo-300 transition-colors">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{t.order} #{order.travel_order_number}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {new Date(order.date_trip).toLocaleDateString()} • {employee?.full_name}
                </p>
              </div>
              <div className="flex items-start gap-4">
                <div className="text-right">
                  <p className="text-2xl font-bold text-emerald-600">{formatCurrency(order.total_amount)}</p>
                  <p className="text-sm text-gray-600">{order.total_distance} km</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDownloadPDF(order)}
                    className="text-emerald-600 hover:text-emerald-700"
                    title={t.download}
                  >
                    <Download className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleEditOrder(order)}
                    className="text-blue-600 hover:text-blue-700"
                    title={t.edit}
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteOrder(order)}
                    className="text-red-600 hover:text-red-700"
                    title={t.delete}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4 mb-4 border border-blue-200">
              <h4 className="text-sm font-bold text-blue-900 mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {t.routeInformation}
              </h4>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center mt-1">
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <div className="w-0.5 h-8 bg-emerald-400"></div>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 font-medium">{t.startingPoint}</p>
                    <p className="text-sm font-semibold text-gray-900">{order.route_from}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center mt-1">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    {order.route_return && <div className="w-0.5 h-8 bg-blue-400"></div>}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-600 font-medium">{t.destination}</p>
                    <p className="text-sm font-semibold text-gray-900">{order.route_to}</p>
                  </div>
                </div>
                {order.route_return && (
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center mt-1">
                      <div className="w-3 h-3 rounded-full bg-gray-500"></div>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-600 font-medium">{t.returnVia}</p>
                      <p className="text-sm font-semibold text-gray-900">{order.route_return}</p>
                    </div>
                  </div>
                )}
                <div className="pt-2 border-t border-blue-200">
                  <p className="text-xs text-gray-600">{t.totalDistance}</p>
                  <p className="text-lg font-bold text-blue-600">{order.total_distance.toFixed(2)} km</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">{t.company}</p>
                <p className="font-semibold text-gray-900">{company?.company_name}</p>
              </div>
              <div>
                <p className="text-gray-600">{t.vehicle}</p>
                <p className="font-semibold text-gray-900">{vehicle?.make_model} ({vehicle?.license_plate})</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-gray-600">{t.purpose}</p>
                <p className="font-semibold text-gray-900">{order.purpose}</p>
              </div>
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}

function SetupTab({
  setupTab,
  setSetupTab,
  companies,
  vehicles,
  employees,
  kmExpenses,
  loadCompanies,
  loadVehicles,
  loadEmployees,
  loadKmExpenses,
}: {
  setupTab: SetupTab;
  setSetupTab: (tab: SetupTab) => void;
  companies: Company[];
  vehicles: Vehicle[];
  employees: Employee[];
  kmExpenses: KmExpense[];
  loadCompanies: () => void;
  loadVehicles: () => void;
  loadEmployees: () => void;
  loadKmExpenses: () => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          onClick={() => setSetupTab('companies')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            setupTab === 'companies'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Companies ({companies.length})
        </button>
        <button
          onClick={() => setSetupTab('vehicles')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            setupTab === 'vehicles'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Car className="w-4 h-4" />
          Vehicles ({vehicles.length})
        </button>
        <button
          onClick={() => setSetupTab('employees')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            setupTab === 'employees'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Users className="w-4 h-4" />
          Employees ({employees.length})
        </button>
        <button
          onClick={() => setSetupTab('expenses')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
            setupTab === 'expenses'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Euro className="w-4 h-4" />
          KM Expenses ({kmExpenses.length})
        </button>
      </div>

      {setupTab === 'companies' && (
        <CompaniesSetup companies={companies} loadCompanies={loadCompanies} />
      )}
      {setupTab === 'vehicles' && (
        <VehiclesSetup vehicles={vehicles} loadVehicles={loadVehicles} />
      )}
      {setupTab === 'employees' && (
        <EmployeesSetup employees={employees} loadEmployees={loadEmployees} />
      )}
      {setupTab === 'expenses' && (
        <KmExpensesSetup kmExpenses={kmExpenses} loadKmExpenses={loadKmExpenses} />
      )}
    </div>
  );
}

function CompaniesSetup({ companies, loadCompanies }: { companies: Company[]; loadCompanies: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ company_name: '', address: '', tax_id: '' });

  const handleSave = async () => {
    if (!formData.company_name.trim() || !formData.address.trim() || !formData.tax_id.trim()) {
      alert('All fields are required');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('companies').insert({
        user_id: user.id,
        company_name: formData.company_name.trim(),
        address: formData.address.trim(),
        tax_id: formData.tax_id.trim(),
      });

      if (error) throw error;

      await loadCompanies();
      setFormData({ company_name: '', address: '', tax_id: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error saving company:', error);
      alert('Failed to save company');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;

    try {
      const { error } = await supabase.from('companies').delete().eq('id', id);
      if (error) throw error;
      await loadCompanies();
    } catch (error) {
      console.error('Error deleting company:', error);
      alert('Failed to delete company');
    }
  };

  return (
    <div className="space-y-4">
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Company
        </button>
      )}

      {showForm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-4">
          <input
            type="text"
            placeholder="Company Name"
            value={formData.company_name}
            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="Address"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="Tax ID"
            value={formData.tax_id}
            onChange={(e) => setFormData({ ...formData, tax_id: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Save
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {companies.map((company) => (
          <div key={company.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
            <div>
              <p className="font-semibold text-gray-900">{company.company_name}</p>
              <p className="text-sm text-gray-600">{company.address}</p>
              <p className="text-sm text-gray-600">Tax ID: {company.tax_id}</p>
            </div>
            <button
              onClick={() => handleDelete(company.id)}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function VehiclesSetup({ vehicles, loadVehicles }: { vehicles: Vehicle[]; loadVehicles: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [formData, setFormData] = useState({ vehicle_type: 'private' as VehicleType, make_model: '', license_plate: '' });

  const handleEdit = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setFormData({
      vehicle_type: vehicle.vehicle_type,
      make_model: vehicle.make_model,
      license_plate: vehicle.license_plate,
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formData.make_model.trim() || !formData.license_plate.trim()) {
      alert('All fields are required');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      if (editingVehicle) {
        const { error } = await supabase
          .from('vehicles')
          .update({
            vehicle_type: formData.vehicle_type,
            make_model: formData.make_model.trim(),
            license_plate: formData.license_plate.trim(),
          })
          .eq('id', editingVehicle.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('vehicles').insert({
          user_id: user.id,
          vehicle_type: formData.vehicle_type,
          make_model: formData.make_model.trim(),
          license_plate: formData.license_plate.trim(),
        });

        if (error) throw error;
      }

      await loadVehicles();
      setFormData({ vehicle_type: 'private', make_model: '', license_plate: '' });
      setShowForm(false);
      setEditingVehicle(null);
    } catch (error) {
      console.error('Error saving vehicle:', error);
      alert('Failed to save vehicle');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingVehicle(null);
    setFormData({ vehicle_type: 'private', make_model: '', license_plate: '' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;

    try {
      const { error } = await supabase.from('vehicles').delete().eq('id', id);
      if (error) throw error;
      await loadVehicles();
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      alert('Failed to delete vehicle');
    }
  };

  return (
    <div className="space-y-4">
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Vehicle
        </button>
      )}

      {showForm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-4">
          <h3 className="font-semibold text-gray-900">
            {editingVehicle ? 'Edit Vehicle' : 'Add Vehicle'}
          </h3>
          <select
            value={formData.vehicle_type}
            onChange={(e) => setFormData({ ...formData, vehicle_type: e.target.value as VehicleType })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value="private">Private</option>
            <option value="company">Company</option>
            <option value="other">Other</option>
          </select>
          <input
            type="text"
            placeholder="Make / Model"
            value={formData.make_model}
            onChange={(e) => setFormData({ ...formData, make_model: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="License Plate No."
            value={formData.license_plate}
            onChange={(e) => setFormData({ ...formData, license_plate: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              {editingVehicle ? 'Update' : 'Save'}
            </button>
            <button
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {vehicles.map((vehicle) => (
          <div key={vehicle.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
            <div>
              <p className="font-semibold text-gray-900">{vehicle.make_model}</p>
              <p className="text-sm text-gray-600">License: {vehicle.license_plate}</p>
              <p className="text-sm text-gray-600">Type: {vehicle.vehicle_type}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleEdit(vehicle)}
                className="text-indigo-600 hover:text-indigo-700"
                title="Edit vehicle"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(vehicle.id)}
                className="text-red-600 hover:text-red-700"
                title="Delete vehicle"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmployeesSetup({ employees, loadEmployees }: { employees: Employee[]; loadEmployees: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ full_name: '', id_number: '', job_title: '' });

  const handleSave = async () => {
    if (!formData.full_name.trim() || !formData.id_number.trim() || !formData.job_title.trim()) {
      alert('All fields are required');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase.from('employees').insert({
        user_id: user.id,
        full_name: formData.full_name.trim(),
        id_number: formData.id_number.trim(),
        job_title: formData.job_title.trim(),
      });

      if (error) throw error;

      await loadEmployees();
      setFormData({ full_name: '', id_number: '', job_title: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error saving employee:', error);
      alert('Failed to save employee');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;

    try {
      const { error } = await supabase.from('employees').delete().eq('id', id);
      if (error) throw error;
      await loadEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
      alert('Failed to delete employee');
    }
  };

  return (
    <div className="space-y-4">
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      )}

      {showForm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="ID Number"
            value={formData.id_number}
            onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <input
            type="text"
            placeholder="Job Title"
            value={formData.job_title}
            onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Save
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {employees.map((employee) => (
          <div key={employee.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg">
            <div>
              <p className="font-semibold text-gray-900">{employee.full_name}</p>
              <p className="text-sm text-gray-600">ID: {employee.id_number}</p>
              <p className="text-sm text-gray-600">Title: {employee.job_title}</p>
            </div>
            <button
              onClick={() => handleDelete(employee.id)}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function KmExpensesSetup({ kmExpenses, loadKmExpenses }: { kmExpenses: KmExpense[]; loadKmExpenses: () => void }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ rate_per_km: '' });

  const handleSave = async () => {
    const rate = parseFloat(formData.rate_per_km);
    if (isNaN(rate) || rate <= 0) {
      alert('Please enter a valid rate');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('km_expenses').update({ is_active: false }).eq('user_id', user.id);

      const { error } = await supabase.from('km_expenses').insert({
        user_id: user.id,
        rate_per_km: rate,
        is_active: true,
      });

      if (error) throw error;

      await loadKmExpenses();
      setFormData({ rate_per_km: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error saving km expense:', error);
      alert('Failed to save km expense');
    }
  };

  const handleSetActive = async (id: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from('km_expenses').update({ is_active: false }).eq('user_id', user.id);
      await supabase.from('km_expenses').update({ is_active: true }).eq('id', id);

      await loadKmExpenses();
    } catch (error) {
      console.error('Error updating km expense:', error);
      alert('Failed to update km expense');
    }
  };

  const handleDelete = async (id: string, isActive: boolean) => {
    if (isActive) {
      alert('Cannot delete the active KM rate. Please set another rate as active first.');
      return;
    }

    if (!confirm('Are you sure you want to delete this KM rate?')) {
      return;
    }

    try {
      const { error } = await supabase.from('km_expenses').delete().eq('id', id);

      if (error) throw error;

      await loadKmExpenses();
    } catch (error) {
      console.error('Error deleting km expense:', error);
      alert('Failed to delete km expense');
    }
  };

  return (
    <div className="space-y-4">
      {!showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add KM Rate
        </button>
      )}

      {showForm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-4">
          <input
            type="number"
            step="0.01"
            placeholder="Rate per KM (€)"
            value={formData.rate_per_km}
            onChange={(e) => setFormData({ ...formData, rate_per_km: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Save
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {kmExpenses.map((expense) => (
          <div key={expense.id} className={`flex items-center justify-between p-4 border rounded-lg ${
            expense.is_active ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-gray-200'
          }`}>
            <div>
              <p className="font-semibold text-gray-900">€{expense.rate_per_km.toFixed(2)} per km</p>
              <p className="text-sm text-gray-600">
                {expense.is_active ? 'Active' : 'Inactive'} • {new Date(expense.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!expense.is_active && (
                <button
                  onClick={() => handleSetActive(expense.id)}
                  className="px-3 py-1 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
                >
                  Set Active
                </button>
              )}
              <button
                onClick={() => handleDelete(expense.id, expense.is_active)}
                className="text-red-600 hover:text-red-700"
                title="Delete KM rate"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
