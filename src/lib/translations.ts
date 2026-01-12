export type Language = 'en' | 'sl';

export interface Translations {
  dashboard: string;
  expenses: string;
  addExpense: string;
  viewExpenses: string;
  deletedExpenses: string;
  income: string;
  addIncome: string;
  viewIncome: string;
  fixedAssets: string;
  assetManagement: string;
  travel: string;
  travelOrders: string;
  statistics: string;
  signOut: string;
  language: string;
  english: string;
  slovenian: string;

  fixedAssetsManagement: string;
  trackAssetsDescription: string;
  addAsset: string;
  cancel: string;
  investmentReliefInfo: string;
  investmentReliefDescription: string;
  hideDetails: string;
  showMore: string;
  eligibleAssets: string;
  electricVehicles: string;
  otherBusinessAssets: string;
  notEligible: string;
  dieselPetrolVehicles: string;
  hybridVehicles: string;
  nonBusinessAssets: string;
  importantClarifications: string;
  reliefDoesNotReduce: string;
  depreciationFromFull: string;
  reliefTaxAllowance: string;
  totalAssets: string;
  purchaseValue: string;
  currentValue: string;
  depreciated: string;
  taxReturn: string;
  eligibleDeductions: string;
  investmentRelief: string;
  firstYearRelief: string;
  yourAssets: string;
  taxDeductible: string;
  purchasePrice: string;
  year5Depreciation: string;
  taxReturnAmount: string;
  ofPurchasePrice: string;
  investmentReliefYear1: string;
  firstYearReliefSmall: string;
  depreciationProgress: string;
  purchased: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    dashboard: 'Dashboard',
    expenses: 'EXPENSES',
    addExpense: 'Add Expense',
    viewExpenses: 'View Expenses',
    deletedExpenses: 'Deleted Expenses',
    income: 'INCOME',
    addIncome: 'Add Income',
    viewIncome: 'View Income',
    fixedAssets: 'FIXED ASSETS',
    assetManagement: 'Asset Management',
    travel: 'TRAVEL',
    travelOrders: 'Travel Orders',
    statistics: 'Statistics',
    signOut: 'Sign Out',
    language: 'Language',
    english: 'English',
    slovenian: 'Slovenian',

    fixedAssetsManagement: 'Fixed Assets Management',
    trackAssetsDescription: 'Track assets with custom 5-year depreciation schedules',
    addAsset: 'Add Asset',
    cancel: 'Cancel',
    investmentReliefInfo: 'Investment Relief – Important Information',
    investmentReliefDescription: 'Understanding investment relief eligibility for vehicles and assets',
    hideDetails: 'Hide Details',
    showMore: 'Show More',
    eligibleAssets: 'Eligible Assets:',
    electricVehicles: '100% electric vehicles (BEV) used for business purposes',
    otherBusinessAssets: 'Other business assets as defined by law',
    notEligible: 'Not Eligible:',
    dieselPetrolVehicles: 'Diesel or petrol vehicles',
    hybridVehicles: 'Most hybrid vehicles (unless low-emission and law specifies)',
    nonBusinessAssets: 'Assets not used for business purposes',
    importantClarifications: 'Important Clarifications:',
    reliefDoesNotReduce: 'Investment Relief does not reduce the asset\'s book value',
    depreciationFromFull: 'Depreciation is calculated from the full acquisition cost, independent of Investment Relief',
    reliefTaxAllowance: 'Investment Relief is a tax allowance only, claimed in the year of purchase',
    totalAssets: 'Total Assets',
    purchaseValue: 'Purchase Value',
    currentValue: 'Current Value',
    depreciated: 'depreciated',
    taxReturn: 'Tax Return',
    eligibleDeductions: 'Eligible deductions',
    investmentRelief: 'Investment Relief',
    firstYearRelief: 'First year relief',
    yourAssets: 'Your Assets',
    taxDeductible: 'Tax Deductible',
    purchasePrice: 'Purchase Price',
    year5Depreciation: '5-Year Depreciation',
    taxReturnAmount: 'Tax Return Amount',
    ofPurchasePrice: 'of purchase price',
    investmentReliefYear1: 'Investment Relief (Year 1)',
    firstYearReliefSmall: 'first year relief',
    depreciationProgress: 'Depreciation Progress',
    purchased: 'Purchased:',
  },
  sl: {
    dashboard: 'Nadzorna plošča',
    expenses: 'STROŠKI',
    addExpense: 'Dodaj strošek',
    viewExpenses: 'Pregled stroškov',
    deletedExpenses: 'Izbrisani stroški',
    income: 'PRIHODKI',
    addIncome: 'Dodaj prihodek',
    viewIncome: 'Pregled prihodkov',
    fixedAssets: 'OSNOVNA SREDSTVA',
    assetManagement: 'Upravljanje sredstev',
    travel: 'POTOVANJA',
    travelOrders: 'Potni nalogi',
    statistics: 'Statistika',
    signOut: 'Odjava',
    language: 'Jezik',
    english: 'Angleščina',
    slovenian: 'Slovenščina',

    fixedAssetsManagement: 'Upravljanje osnovnih sredstev',
    trackAssetsDescription: 'Spremljajte sredstva s prilagojenimi 5-letnimi amortizacijskimi načrti',
    addAsset: 'Dodaj sredstvo',
    cancel: 'Prekliči',
    investmentReliefInfo: 'Investicijska olajšava – Pomembne informacije',
    investmentReliefDescription: 'Razumevanje upravičenosti do investicijske olajšave za vozila in sredstva',
    hideDetails: 'Skrij podrobnosti',
    showMore: 'Prikaži več',
    eligibleAssets: 'Upravičena sredstva:',
    electricVehicles: '100% električna vozila (BEV) uporabljena za poslovno namene',
    otherBusinessAssets: 'Druga poslovna sredstva, kot jih opredeljuje zakon',
    notEligible: 'Neupravičeno:',
    dieselPetrolVehicles: 'Dizelska ali bencinska vozila',
    hybridVehicles: 'Večina hibridnih vozil (razen če so nizkoemisijska in jih zakon določa)',
    nonBusinessAssets: 'Sredstva, ki se ne uporabljajo za poslovne namene',
    importantClarifications: 'Pomembne razjasnitve:',
    reliefDoesNotReduce: 'Investicijska olajšava ne zmanjšuje knjigovodske vrednosti sredstva',
    depreciationFromFull: 'Amortizacija se izračuna iz polne nabavne vrednosti, neodvisno od investicijske olajšave',
    reliefTaxAllowance: 'Investicijska olajšava je samo davčna olajšava, uveljavljena v letu nakupa',
    totalAssets: 'Skupaj sredstev',
    purchaseValue: 'Nabavna vrednost',
    currentValue: 'Trenutna vrednost',
    depreciated: 'amortizirano',
    taxReturn: 'Davčna napoved',
    eligibleDeductions: 'Upravičeni odbitki',
    investmentRelief: 'Investicijska olajšava',
    firstYearRelief: 'Olajšava prvo leto',
    yourAssets: 'Vaša sredstva',
    taxDeductible: 'Davčno odbitno',
    purchasePrice: 'Nabavna cena',
    year5Depreciation: '5-letna amortizacija',
    taxReturnAmount: 'Znesek davčne napovedi',
    ofPurchasePrice: 'nabavne cene',
    investmentReliefYear1: 'Investicijska olajšava (leto 1)',
    firstYearReliefSmall: 'olajšava prvo leto',
    depreciationProgress: 'Napredek amortizacije',
    purchased: 'Nakup:',
  },
};
