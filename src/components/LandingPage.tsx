import { useState } from 'react';
import { FileText, Sparkles, BarChart3, Lock, TrendingUp, Receipt, ArrowRight, Languages, Navigation, Package } from 'lucide-react';
import Iridescence from './Iridescence';

type Language = 'en' | 'sl';

const translations = {
  en: {
    getStarted: 'Get Started',
    aiPowered: 'AI-Powered Financial Management',
    heroTitle: 'Manage Your Invoices',
    heroSubtitle: 'with Intelligence',
    heroDescription: 'Upload invoices, extract data automatically with AI, and track your finances effortlessly. Say goodbye to manual data entry and hello to smart automation.',
    startTrackingFree: 'Start Tracking Free',
    dashboardPreview: 'Dashboard Preview',
    totalIncome: 'Total Income',
    totalExpenses: 'Total Expenses',
    netProfit: 'Net Profit',
    powerfulFeatures: 'Powerful Features',
    everythingYouNeed: 'Everything you need to manage your finances',
    aiExtraction: 'AI-Powered Extraction',
    aiExtractionDesc: 'Automatically extract supplier name, date, amounts, and VAT from any invoice using advanced AI technology.',
    multipleFormats: 'Multiple Formats',
    multipleFormatsDesc: 'Support for PDF, JPG, PNG, and CSV formats. Upload and process any invoice type with ease.',
    visualAnalytics: 'Visual Analytics',
    visualAnalyticsDesc: 'Track spending with beautiful charts and graphs. Understand your financial patterns at a glance.',
    privacyFirst: 'Privacy First',
    privacyFirstDesc: 'We extract and store only the essential data you need. Your sensitive invoice files stay private and secure.',
    travelOrders: 'Travel Order Tracking',
    travelOrdersDesc: 'Create and manage travel orders with automatic distance calculation and expense tracking for business trips.',
    fixedAssets: 'Fixed Assets Management',
    fixedAssetsDesc: 'Track and manage your company assets with depreciation calculations and investment relief monitoring.',
    simplePricing: 'Simple Pricing',
    startManaging: 'Start managing your finances today',
    freeTrial: '7 Days Free Trial',
    proSubscription: 'Pro Subscription',
    everythingYouNeedBusiness: 'Everything you need to manage your business finances',
    perMonth: '/month',
    afterTrial: 'after trial period',
    unlimitedInvoices: 'Unlimited invoice uploads',
    aiDataExtraction: 'AI-powered data extraction',
    advancedAnalytics: 'Advanced analytics & reports',
    incomeExpenseTracking: 'Income & expense tracking',
    vatCalculation: 'VAT calculation & monitoring',
    secureStorage: 'Secure data storage',
    subscribeNow: 'Subscribe Now',
    cancelAnytime: 'Cancel anytime. No hidden fees.',
    howItWorks: 'How It Works',
    simpleFastIntelligent: 'Simple, fast, and intelligent',
    step1Title: 'Upload Your Invoice',
    step1Desc: 'Simply drag and drop or select your invoice file. We support all major formats.',
    step2Title: 'AI Extracts the Data',
    step2Desc: 'Our AI automatically reads and extracts all relevant information in seconds.',
    step3Title: 'Track & Analyze',
    step3Desc: 'View expenses by category, track VAT, and analyze patterns with visual charts.',
    readyToStart: 'Ready to Get Started?',
    joinToday: 'Join today and simplify your financial management',
    getStartedFree: 'Get Started Free',
    aiInvoiceManagement: 'AI-powered invoice management for modern businesses',
    allRightsReserved: '© 2025 Monetar Finance. All rights reserved.',
  },
  sl: {
    getStarted: 'Začnite',
    aiPowered: 'Finančno Upravljanje z UI',
    heroTitle: 'Upravljajte Svoje Račune',
    heroSubtitle: 'z Inteligenco',
    heroDescription: 'Naložite račune, samodejno izvlecite podatke z UI in spremljajte svoje finance brez truda. Slovo ročnemu vnosu podatkov in pozdravljamo pametno avtomatizacijo.',
    startTrackingFree: 'Začnite Spremljati Brezplačno',
    dashboardPreview: 'Predogled Nadzorne Plošče',
    totalIncome: 'Skupni Prihodki',
    totalExpenses: 'Skupni Odhodki',
    netProfit: 'Neto Dobiček',
    powerfulFeatures: 'Močne Funkcije',
    everythingYouNeed: 'Vse kar potrebujete za upravljanje svojih financ',
    aiExtraction: 'Izvleček z UI',
    aiExtractionDesc: 'Samodejno izvlecite ime dobavitelja, datum, zneske in DDV iz katerega koli računa z napredno tehnologijo UI.',
    multipleFormats: 'Več Formatov',
    multipleFormatsDesc: 'Podpora za PDF, JPG, PNG in CSV formate. Naložite in obdelujte kakršen koli tip računa z lahkoto.',
    visualAnalytics: 'Vizualna Analitika',
    visualAnalyticsDesc: 'Spremljajte stroške z lepimi grafikoni in diagrami. Razumejte svoje finančne vzorce na prvi pogled.',
    privacyFirst: 'Zasebnost na Prvem Mestu',
    privacyFirstDesc: 'Izvlečemo in shranimo samo bistvene podatke, ki jih potrebujete. Vaše občutljive datoteke računov ostanejo zasebne in varne.',
    travelOrders: 'Spremljanje Potnih Nalogov',
    travelOrdersDesc: 'Ustvarite in upravljajte potne naloge z avtomatskim izračunom razdalje in spremljanjem stroškov za poslovna potovanja.',
    fixedAssets: 'Upravljanje Osnovnih Sredstev',
    fixedAssetsDesc: 'Spremljajte in upravljajte osnovna sredstva podjetja z izračuni amortizacije in spremljanjem investicijskih olajšav.',
    simplePricing: 'Preprosta Cenitev',
    startManaging: 'Začnite upravljati svoje finance danes',
    freeTrial: '7 Dni Brezplačnega Preizkusa',
    proSubscription: 'Pro Naročnina',
    everythingYouNeedBusiness: 'Vse kar potrebujete za upravljanje financ vašega podjetja',
    perMonth: '/mesec',
    afterTrial: 'po preizkusnem obdobju',
    unlimitedInvoices: 'Neomejene naložbe računov',
    aiDataExtraction: 'Izvleček podatkov z UI',
    advancedAnalytics: 'Napredna analitika in poročila',
    incomeExpenseTracking: 'Spremljanje prihodkov in odhodkov',
    vatCalculation: 'Izračun in spremljanje DDV',
    secureStorage: 'Varno shranjevanje podatkov',
    subscribeNow: 'Naročite Se Zdaj',
    cancelAnytime: 'Prekličite kadarkoli. Brez skritih stroškov.',
    howItWorks: 'Kako Deluje',
    simpleFastIntelligent: 'Preprosto, hitro in inteligentno',
    step1Title: 'Naložite Svoj Račun',
    step1Desc: 'Preprosto povlecite in spustite ali izberite svojo datoteko računa. Podpiramo vse glavne formate.',
    step2Title: 'UI Izvleče Podatke',
    step2Desc: 'Naša UI samodejno prebere in izvleče vse relevantne informacije v sekundah.',
    step3Title: 'Spremljajte in Analizirajte',
    step3Desc: 'Oglejte si odhodke po kategorijah, spremljajte DDV in analizirajte vzorce z vizualnimi grafikoni.',
    readyToStart: 'Pripravljeni za Začetek?',
    joinToday: 'Pridružite se danes in poenostavite upravljanje svojih financ',
    getStartedFree: 'Začnite Brezplačno',
    aiInvoiceManagement: 'Upravljanje računov z UI za moderna podjetja',
    allRightsReserved: '© 2025 Monetar Finance. Vse pravice pridržane.',
  }
};

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('landingPageLanguage');
    return (saved === 'sl' ? 'sl' : 'en') as Language;
  });

  const toggleLanguage = () => {
    const newLang: Language = language === 'en' ? 'sl' : 'en';
    setLanguage(newLang);
    localStorage.setItem('landingPageLanguage', newLang);
  };

  const t = translations[language];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <Iridescence color={[0.9, 0.85, 1]} speed={0.5} amplitude={0.15} mouseReact={true} />
      <nav className="glass-card sticky top-0 z-50 border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg">
                <img
                  src="/ChatGPT Image Oct 26, 2025, 06_27_02 AM.png"
                  alt="Monetar Finance Logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                Monetar Finance
              </span>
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
              <button
                onClick={onGetStarted}
                className="gradient-primary text-white px-8 py-3 rounded-2xl font-semibold hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 flex items-center gap-2"
              >
                {t.getStarted}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="relative z-10">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 text-center relative">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-10 left-1/4 w-1 h-1 bg-violet-500 rounded-full animate-ping"></div>
            <div className="absolute top-20 right-1/3 w-1 h-1 bg-fuchsia-500 rounded-full animate-ping animation-delay-1000"></div>
            <div className="absolute top-32 left-1/2 w-1 h-1 bg-pink-500 rounded-full animate-ping animation-delay-2000"></div>
            <div className="absolute top-40 right-1/4 w-1 h-1 bg-violet-500 rounded-full animate-ping animation-delay-3000"></div>
          </div>

          <div className="max-w-4xl mx-auto relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 animate-float">
              <Sparkles className="w-5 h-5 text-violet-600 animate-pulse" />
              <span className="text-sm font-semibold text-gray-700">{t.aiPowered}</span>
            </div>

            <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
              <span className="bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 bg-clip-text text-transparent">
                {t.heroTitle}
              </span>
              <br />
              <span className="text-gray-900">{t.heroSubtitle}</span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-600 mb-12 leading-relaxed max-w-3xl mx-auto">
              {t.heroDescription}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={onGetStarted}
                className="gradient-primary text-white px-10 py-5 rounded-2xl text-lg font-bold hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                {t.startTrackingFree}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="mt-24 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-transparent"></div>
            <div className="glass-card rounded-3xl shadow-2xl overflow-hidden max-w-6xl mx-auto border border-white/30">
              <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-4 flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-white/80"></div>
                <div className="w-3 h-3 rounded-full bg-white/60"></div>
                <div className="w-3 h-3 rounded-full bg-white/40"></div>
                <span className="ml-4 text-white/90 text-sm font-medium">{t.dashboardPreview}</span>
              </div>
              <div className="p-8 bg-gradient-to-br from-violet-50/50 to-fuchsia-50/50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-green-400/20 to-emerald-500/20 rounded-full blur-2xl"></div>
                    <div className="relative">
                      <div className="w-12 h-12 rounded-2xl gradient-success flex items-center justify-center mb-4 shadow-lg">
                        <TrendingUp className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-sm font-medium text-gray-600 mb-2">{t.totalIncome}</div>
                      <div className="text-4xl font-bold text-gray-900">$24,550</div>
                    </div>
                  </div>

                  <div className="glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-400/20 to-rose-500/20 rounded-full blur-2xl"></div>
                    <div className="relative">
                      <div className="w-12 h-12 rounded-2xl gradient-danger flex items-center justify-center mb-4 shadow-lg">
                        <Receipt className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-sm font-medium text-gray-600 mb-2">{t.totalExpenses}</div>
                      <div className="text-4xl font-bold text-gray-900">$12,450</div>
                    </div>
                  </div>

                  <div className="glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-400/20 to-green-500/20 rounded-full blur-2xl"></div>
                    <div className="relative">
                      <div className="w-12 h-12 rounded-2xl gradient-success flex items-center justify-center mb-4 shadow-lg">
                        <BarChart3 className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-sm font-medium text-gray-600 mb-2">{t.netProfit}</div>
                      <div className="text-4xl font-bold text-green-700">$12,100</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style={{ stopColor: '#8b5cf6', stopOpacity: 0 }} />
                  <stop offset="50%" style={{ stopColor: '#d946ef', stopOpacity: 1 }} />
                  <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 0 }} />
                </linearGradient>
              </defs>
              <line x1="20%" y1="40%" x2="80%" y2="40%" stroke="url(#lineGradient)" strokeWidth="2" className="animate-pulse" />
              <line x1="50%" y1="20%" x2="50%" y2="80%" stroke="url(#lineGradient)" strokeWidth="2" className="animate-pulse" />
              <circle cx="25%" cy="40%" r="4" fill="#8b5cf6" className="animate-ping" opacity="0.5" />
              <circle cx="75%" cy="40%" r="4" fill="#d946ef" className="animate-ping" opacity="0.5" />
            </svg>
          </div>

          <div className="text-center mb-16 relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                {t.powerfulFeatures}
              </span>
            </h2>
            <p className="text-xl text-gray-600">{t.everythingYouNeed}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
            <div className="glass-card rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-400/20 to-fuchsia-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{t.aiExtraction}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {t.aiExtractionDesc}
                </p>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-400/20 to-emerald-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl gradient-success flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <FileText className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{t.multipleFormats}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {t.multipleFormatsDesc}
                </p>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-indigo-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl gradient-info flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <BarChart3 className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{t.visualAnalytics}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {t.visualAnalyticsDesc}
                </p>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-gray-400/20 to-slate-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-600 to-slate-700 flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Lock className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{t.privacyFirst}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {t.privacyFirstDesc}
                </p>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-400/20 to-blue-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Navigation className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{t.travelOrders}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {t.travelOrdersDesc}
                </p>
              </div>
            </div>

            <div className="glass-card rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-400/20 to-amber-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-600 to-amber-700 flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Package className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{t.fixedAssets}</h3>
                <p className="text-gray-600 leading-relaxed">
                  {t.fixedAssetsDesc}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative">
          <div className="text-center mb-16 relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                {t.simplePricing}
              </span>
            </h2>
            <p className="text-xl text-gray-600">{t.startManaging}</p>
          </div>

          <div className="max-w-md mx-auto relative z-10">
            <div className="glass-card rounded-3xl shadow-2xl overflow-hidden border-2 border-violet-200 hover:border-violet-300 transition-all duration-300 transform hover:-translate-y-2">
              <div className="bg-gradient-to-r from-violet-600 to-fuchsia-600 p-8 text-center text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
                <div className="relative">
                  <div className="inline-block bg-white/20 backdrop-blur-sm px-4 py-1 rounded-full text-sm font-semibold mb-4">
                    {t.freeTrial}
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{t.proSubscription}</h3>
                  <p className="text-white/90 mb-6">{t.everythingYouNeedBusiness}</p>
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-5xl font-bold">€19.90</span>
                    <span className="text-xl text-white/80">{t.perMonth}</span>
                  </div>
                  <p className="text-sm text-white/70 mt-2">{t.afterTrial}</p>
                </div>
              </div>

              <div className="p-8">
                <ul className="space-y-4 mb-8">
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-700 font-medium">{t.unlimitedInvoices}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-700 font-medium">{t.aiDataExtraction}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-700 font-medium">{t.advancedAnalytics}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-700 font-medium">{t.incomeExpenseTracking}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-700 font-medium">{t.vatCalculation}</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="text-gray-700 font-medium">{t.secureStorage}</span>
                  </li>
                </ul>

                <button
                  onClick={() => window.open('https://buy.stripe.com/dRm9AVdxd2TYfjA5YlfjG1s', '_blank')}
                  className="w-full gradient-primary text-white px-8 py-4 rounded-2xl text-lg font-bold hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 flex items-center justify-center gap-2"
                >
                  {t.subscribeNow}
                  <ArrowRight className="w-5 h-5" />
                </button>

                <p className="text-center text-sm text-gray-500 mt-4">
                  {t.cancelAnytime}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="glass-card rounded-3xl shadow-2xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              <div className="p-12 lg:p-16 flex flex-col justify-center">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">
                  <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                    {t.howItWorks}
                  </span>
                </h2>
                <p className="text-xl text-gray-600 mb-12">{t.simpleFastIntelligent}</p>

                <div className="space-y-8">
                  <div className="flex gap-6 items-start">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                        <span className="text-2xl font-bold text-white">1</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.step1Title}</h3>
                      <p className="text-gray-600 leading-relaxed">
                        {t.step1Desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-6 items-start">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                        <span className="text-2xl font-bold text-white">2</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.step2Title}</h3>
                      <p className="text-gray-600 leading-relaxed">
                        {t.step2Desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-6 items-start">
                    <div className="flex-shrink-0">
                      <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                        <span className="text-2xl font-bold text-white">3</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">{t.step3Title}</h3>
                      <p className="text-gray-600 leading-relaxed">
                        {t.step3Desc}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-violet-600 to-fuchsia-600 p-12 lg:p-16 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-24 h-24 mx-auto mb-8 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center">
                    <Sparkles className="w-12 h-12 text-white" />
                  </div>
                  <h3 className="text-3xl font-bold mb-4">{t.readyToStart}</h3>
                  <p className="text-xl text-white/90 mb-8">
                    {t.joinToday}
                  </p>
                  <button
                    onClick={onGetStarted}
                    className="bg-white text-violet-600 px-10 py-5 rounded-2xl text-lg font-bold hover:bg-violet-50 transition-all duration-300 transform hover:-translate-y-1 shadow-2xl flex items-center gap-2 mx-auto"
                  >
                    {t.getStartedFree}
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-20 relative z-10">
        <div className="glass-card border-t border-white/20 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex flex-col items-center text-center">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg">
                  <img
                    src="/ChatGPT Image Oct 26, 2025, 06_27_02 AM.png"
                    alt="Monetar Finance Logo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-2xl font-bold text-gray-900">
                  Monetar Finance
                </span>
              </div>
              <p className="text-gray-600 font-medium">{t.aiInvoiceManagement}</p>
              <p className="text-sm text-gray-500 mt-4">{t.allRightsReserved}</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
