import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import LandingPage from './components/LandingPage';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import UploadInvoice from './components/UploadInvoice';
import InvoiceList from './components/InvoiceList';
import UploadIncome from './components/UploadIncome';
import IncomeList from './components/IncomeList';
import { Statistics } from './components/Statistics';
import DeletedExpenses from './components/DeletedExpenses';
import AssetManagement from './components/AssetManagement';
import TravelOrders from './components/TravelOrders';
import { LayoutDashboard, Upload, FileText, LogOut, TrendingUp, DollarSign, Receipt, Menu, ChevronLeft, BarChart3, Archive, Package, Car, Languages } from 'lucide-react';
import { useLanguage } from './lib/LanguageContext';

type Page = 'dashboard' | 'upload-expense' | 'expenses' | 'upload-income' | 'income' | 'statistics' | 'deleted-expenses' | 'asset-management' | 'travel-orders';

function App() {
  const { language, setLanguage, t } = useLanguage();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAuth, setShowAuth] = useState(false);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);

  useEffect(() => {
    console.log('App mounted');
    checkUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null);
      })();
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkUser = async () => {
    try {
      console.log('Checking user...');
      const { data: { user } } = await supabase.auth.getUser();
      console.log('User result:', user);
      setUser(user);
    } catch (error) {
      console.error('Error checking user:', error);
      setUser(null);
    } finally {
      console.log('Setting loading to false');
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    if (!showAuth) {
      return <LandingPage onGetStarted={() => setShowAuth(true)} />;
    }
    return <Auth onAuthComplete={checkUser} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`bg-white border-r border-gray-200 fixed h-full transition-all duration-300 z-40 w-64 ${
          sidebarExpanded ? 'lg:w-64' : 'lg:w-16'
        } ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="w-10 h-10 rounded-lg overflow-hidden">
                <img
                  src="/ChatGPT Image Oct 26, 2025, 06_27_02 AM.png"
                  alt="Monetar Finance Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-lg font-bold text-gray-900">Monetar Finance</span>
            </div>
            {sidebarExpanded ? (
              <div className="hidden lg:flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg overflow-hidden">
                  <img
                    src="/ChatGPT Image Oct 26, 2025, 06_27_02 AM.png"
                    alt="Monetar Finance Logo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-lg font-bold text-gray-900">Monetar Finance</span>
              </div>
            ) : (
              <div className="hidden lg:block w-10 h-10 rounded-lg overflow-hidden mx-auto">
                <img
                  src="/ChatGPT Image Oct 26, 2025, 06_27_02 AM.png"
                  alt="Monetar Finance Logo"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <button
            onClick={() => setSidebarExpanded(!sidebarExpanded)}
            className="hidden lg:block absolute -right-3 top-20 bg-white border border-gray-200 rounded-full p-1 shadow-md hover:shadow-lg transition-shadow"
            title={sidebarExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {sidebarExpanded ? (
              <ChevronLeft className="w-4 h-4 text-gray-600" />
            ) : (
              <Menu className="w-4 h-4 text-gray-600" />
            )}
          </button>

          <nav className="flex-1 overflow-y-auto py-6">
            <div className="space-y-1 px-3">
              <button
                onClick={() => {
                  setCurrentPage('dashboard');
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                  currentPage === 'dashboard'
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-100'
                } ${!sidebarExpanded && 'lg:justify-center'}`}
                title={!sidebarExpanded ? t.dashboard : ''}
              >
                <LayoutDashboard className="w-5 h-5 flex-shrink-0" />
                <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.dashboard}</span>
              </button>

              <div className="py-2">
                <div className={`text-xs font-semibold text-gray-400 px-3 mb-2 ${!sidebarExpanded && 'lg:hidden'}`}>
                  {t.expenses}
                </div>
                <button
                  onClick={() => {
                    setCurrentPage('upload-expense');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                    currentPage === 'upload-expense'
                      ? 'bg-red-50 text-red-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${!sidebarExpanded && 'lg:justify-center'}`}
                  title={!sidebarExpanded ? t.addExpense : ''}
                >
                  <Upload className="w-5 h-5 flex-shrink-0" />
                  <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.addExpense}</span>
                </button>

                <button
                  onClick={() => {
                    setCurrentPage('expenses');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                    currentPage === 'expenses'
                      ? 'bg-red-50 text-red-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${!sidebarExpanded && 'lg:justify-center'}`}
                  title={!sidebarExpanded ? t.viewExpenses : ''}
                >
                  <Receipt className="w-5 h-5 flex-shrink-0" />
                  <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.viewExpenses}</span>
                </button>

                <button
                  onClick={() => {
                    setCurrentPage('deleted-expenses');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                    currentPage === 'deleted-expenses'
                      ? 'bg-red-50 text-red-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${!sidebarExpanded && 'lg:justify-center'}`}
                  title={!sidebarExpanded ? t.deletedExpenses : ''}
                >
                  <Archive className="w-5 h-5 flex-shrink-0" />
                  <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.deletedExpenses}</span>
                </button>
              </div>

              <div className="py-2">
                <div className={`text-xs font-semibold text-gray-400 px-3 mb-2 ${!sidebarExpanded && 'lg:hidden'}`}>
                  {t.income}
                </div>
                <button
                  onClick={() => {
                    setCurrentPage('upload-income');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                    currentPage === 'upload-income'
                      ? 'bg-green-50 text-green-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${!sidebarExpanded && 'lg:justify-center'}`}
                  title={!sidebarExpanded ? t.addIncome : ''}
                >
                  <DollarSign className="w-5 h-5 flex-shrink-0" />
                  <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.addIncome}</span>
                </button>

                <button
                  onClick={() => {
                    setCurrentPage('income');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                    currentPage === 'income'
                      ? 'bg-green-50 text-green-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${!sidebarExpanded && 'lg:justify-center'}`}
                  title={!sidebarExpanded ? t.viewIncome : ''}
                >
                  <TrendingUp className="w-5 h-5 flex-shrink-0" />
                  <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.viewIncome}</span>
                </button>
              </div>

              <div className="py-2">
                <div className={`text-xs font-semibold text-gray-400 px-3 mb-2 ${!sidebarExpanded && 'lg:hidden'}`}>
                  {t.fixedAssets}
                </div>
                <button
                  onClick={() => {
                    setCurrentPage('asset-management');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                    currentPage === 'asset-management'
                      ? 'bg-purple-50 text-purple-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${!sidebarExpanded && 'lg:justify-center'}`}
                  title={!sidebarExpanded ? t.assetManagement : ''}
                >
                  <Package className="w-5 h-5 flex-shrink-0" />
                  <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.assetManagement}</span>
                </button>
              </div>

              <div className="py-2">
                <div className={`text-xs font-semibold text-gray-400 px-3 mb-2 ${!sidebarExpanded && 'lg:hidden'}`}>
                  {t.travel}
                </div>
                <button
                  onClick={() => {
                    setCurrentPage('travel-orders');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                    currentPage === 'travel-orders'
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${!sidebarExpanded && 'lg:justify-center'}`}
                  title={!sidebarExpanded ? t.travelOrders : ''}
                >
                  <Car className="w-5 h-5 flex-shrink-0" />
                  <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.travelOrders}</span>
                </button>
              </div>

              <div className="py-2">
                <button
                  onClick={() => {
                    setCurrentPage('statistics');
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium transition-all ${
                    currentPage === 'statistics'
                      ? 'bg-cyan-50 text-cyan-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  } ${!sidebarExpanded && 'lg:justify-center'}`}
                  title={!sidebarExpanded ? t.statistics : ''}
                >
                  <BarChart3 className="w-5 h-5 flex-shrink-0" />
                  <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.statistics}</span>
                </button>
              </div>
            </div>
          </nav>

          <div className="border-t border-gray-200 p-3 space-y-2">
            <div className="relative">
              <button
                onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition-all ${
                  !sidebarExpanded && 'lg:justify-center'
                }`}
                title={!sidebarExpanded ? t.language : ''}
              >
                <Languages className="w-5 h-5 flex-shrink-0" />
                <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.language}</span>
              </button>

              {showLanguageMenu && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setShowLanguageMenu(false)}
                  />
                  <div className="absolute bottom-full left-0 mb-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg z-40 overflow-hidden">
                    <button
                      onClick={() => {
                        setLanguage('en');
                        setShowLanguageMenu(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors ${
                        language === 'en'
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="text-lg">🇬🇧</span>
                      <span>{t.english}</span>
                    </button>
                    <button
                      onClick={() => {
                        setLanguage('sl');
                        setShowLanguageMenu(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-medium transition-colors ${
                        language === 'sl'
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <span className="text-lg">🇸🇮</span>
                      <span>{t.slovenian}</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={handleSignOut}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 transition-all ${
                !sidebarExpanded && 'lg:justify-center'
              }`}
              title={!sidebarExpanded ? t.signOut : ''}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              <span className={sidebarExpanded ? '' : 'lg:hidden'}>{t.signOut}</span>
            </button>
          </div>
        </div>
      </aside>

      <div className={`flex-1 transition-all duration-300 ${sidebarExpanded ? 'lg:ml-64' : 'lg:ml-16'}`}>
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label="Open menu"
                >
                  <Menu className="w-6 h-6 text-gray-700" />
                </button>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {currentPage === 'dashboard' && t.dashboard}
                  {currentPage === 'upload-expense' && t.addExpense}
                  {currentPage === 'expenses' && t.viewExpenses}
                  {currentPage === 'upload-income' && t.addIncome}
                  {currentPage === 'income' && t.viewIncome}
                  {currentPage === 'statistics' && t.statistics}
                  {currentPage === 'deleted-expenses' && t.deletedExpenses}
                  {currentPage === 'asset-management' && t.assetManagement}
                  {currentPage === 'travel-orders' && t.travelOrders}
                </h1>
              </div>
            </div>
          </div>
        </nav>

        <main className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {currentPage === 'dashboard' && <Dashboard />}
          {currentPage === 'upload-expense' && <UploadInvoice />}
          {currentPage === 'expenses' && <InvoiceList key={currentPage} />}
          {currentPage === 'upload-income' && <UploadIncome />}
          {currentPage === 'income' && <IncomeList key={currentPage} />}
          {currentPage === 'statistics' && <Statistics />}
          {currentPage === 'deleted-expenses' && <DeletedExpenses />}
          {currentPage === 'asset-management' && <AssetManagement />}
          {currentPage === 'travel-orders' && <TravelOrders />}
        </main>
      </div>
    </div>
  );
}

export default App;
