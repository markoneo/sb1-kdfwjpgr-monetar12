/*
  # Create invoices table for Invoice Tracker

  1. New Tables
    - `invoices`
      - `id` (uuid, primary key) - Unique identifier for each invoice
      - `user_id` (uuid) - Reference to authenticated user
      - `invoice_date` (date) - Date on the invoice
      - `supplier_name` (text) - Name of the supplier/vendor
      - `total_amount` (decimal) - Total invoice amount
      - `vat_amount` (decimal) - VAT/tax amount
      - `category` (text) - Invoice category (Fuel, Maintenance, Office, Travel, Other)
      - `file_url` (text) - URL to the stored invoice file
      - `file_name` (text) - Original filename
      - `created_at` (timestamptz) - When the record was created
      - `updated_at` (timestamptz) - When the record was last updated

  2. Security
    - Enable RLS on `invoices` table
    - Add policy for authenticated users to read their own invoices
    - Add policy for authenticated users to insert their own invoices
    - Add policy for authenticated users to update their own invoices
    - Add policy for authenticated users to delete their own invoices

  3. Important Notes
    - All monetary values use decimal type for precision
    - Category is stored as text with validation at application level
    - File URL references Supabase Storage location
    - Each invoice belongs to a specific user for multi-tenant support
*/

CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  invoice_date date NOT NULL,
  supplier_name text NOT NULL,
  total_amount decimal(10, 2) NOT NULL DEFAULT 0,
  vat_amount decimal(10, 2) NOT NULL DEFAULT 0,
  category text NOT NULL DEFAULT 'Other',
  file_url text NOT NULL,
  file_name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own invoices
CREATE POLICY "Users can view own invoices"
  ON invoices
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own invoices
CREATE POLICY "Users can insert own invoices"
  ON invoices
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own invoices
CREATE POLICY "Users can update own invoices"
  ON invoices
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own invoices
CREATE POLICY "Users can delete own invoices"
  ON invoices
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create index for faster queries by user and date
CREATE INDEX IF NOT EXISTS idx_invoices_user_date ON invoices(user_id, invoice_date DESC);

-- Create index for category filtering
CREATE INDEX IF NOT EXISTS idx_invoices_category ON invoices(user_id, category);