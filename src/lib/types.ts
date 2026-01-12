export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      invoices: {
        Row: {
          id: string
          user_id: string
          invoice_date: string
          supplier_name: string
          total_amount: number
          vat_amount: number
          category: InvoiceCategory
          file_url: string | null
          file_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          invoice_date: string
          supplier_name: string
          total_amount: number
          vat_amount: number
          category: InvoiceCategory
          file_url?: string | null
          file_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          invoice_date?: string
          supplier_name?: string
          total_amount?: number
          vat_amount?: number
          category?: InvoiceCategory
          file_url?: string
          file_name?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export type InvoiceCategory = 'Fuel' | 'Maintenance' | 'Office' | 'Travel' | 'Other';
export type IncomeCategory = 'Sales' | 'Services' | 'Investment' | 'Refund' | 'Other';
export type BudgetPeriod = 'monthly' | 'quarterly' | 'yearly';

export interface Invoice {
  id: string;
  user_id: string;
  invoice_date: string;
  supplier_name: string;
  total_amount: number;
  vat_amount: number;
  category: InvoiceCategory;
  file_url?: string | null;
  file_name?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface Income {
  id: string;
  user_id: string;
  income_date: string;
  source_name: string;
  amount: number;
  vat_amount: number;
  category: IncomeCategory;
  notes: string;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category: string;
  limit_amount: number;
  period: BudgetPeriod;
  created_at: string;
  updated_at: string;
}

export interface MonthlyExpense {
  month: string;
  total: number;
}

export interface MonthlyIncome {
  month: string;
  total: number;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  expenses: MonthlyExpense[];
  income: MonthlyIncome[];
}

export interface FixedAsset {
  id: string;
  user_id: string;
  asset_name: string;
  purchase_price: number;
  depreciation_rate: number;
  year1_rate: number;
  year2_rate: number;
  year3_rate: number;
  year4_rate: number;
  year5_rate: number;
  tax_return_eligible: boolean;
  tax_return_percentage: number;
  investment_relief_percentage: number;
  purchase_date: string;
  created_at: string;
  updated_at?: string;
}

export interface DepreciationSchedule {
  year: number;
  yearLabel: string;
  depreciationRate: number;
  annualDepreciation: number;
  cumulativeDepreciation: number;
  bookValue: number;
}

export type VehicleType = 'private' | 'company' | 'other';

export interface Company {
  id: string;
  user_id: string;
  company_name: string;
  address: string;
  tax_id: string;
  created_at: string;
  updated_at?: string;
}

export interface Vehicle {
  id: string;
  user_id: string;
  vehicle_type: VehicleType;
  make_model: string;
  license_plate: string;
  created_at: string;
  updated_at?: string;
}

export interface Employee {
  id: string;
  user_id: string;
  full_name: string;
  id_number: string;
  job_title: string;
  created_at: string;
  updated_at?: string;
}

export interface KmExpense {
  id: string;
  user_id: string;
  rate_per_km: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface TravelOrder {
  id: string;
  user_id: string;
  company_id: string | null;
  employee_id: string | null;
  vehicle_id: string | null;
  travel_order_number: string;
  date_issue: string;
  date_trip: string;
  route_from: string;
  route_to: string;
  route_return: string | null;
  purpose: string;
  odometer_start: number;
  odometer_end: number;
  total_distance: number;
  km_rate: number;
  km_amount: number;
  total_amount: number;
  created_at: string;
  updated_at?: string;
}
