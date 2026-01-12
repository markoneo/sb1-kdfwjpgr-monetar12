/*
  # Create deleted invoices tracking table

  1. New Tables
    - `deleted_invoices`
      - `id` (uuid, primary key) - Unique identifier for the deletion record
      - `user_id` (uuid, foreign key) - References auth.users
      - `original_invoice_id` (uuid) - ID of the original invoice that was deleted
      - `invoice_date` (date) - Original invoice date
      - `supplier_name` (text) - Original supplier name
      - `total_amount` (decimal) - Original total amount
      - `vat_amount` (decimal) - Original VAT amount
      - `category` (text) - Original category
      - `file_url` (text) - Original file URL (if available)
      - `file_name` (text) - Original file name (if available)
      - `deleted_at` (timestamptz) - When the invoice was deleted
      - `created_at` (timestamptz) - When the original invoice was created
  
  2. Security
    - Enable RLS on `deleted_invoices` table
    - Add policy for authenticated users to read their own deleted invoices
    - Add policy for authenticated users to insert their own deleted invoices
*/

CREATE TABLE IF NOT EXISTS deleted_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  original_invoice_id uuid NOT NULL,
  invoice_date date NOT NULL,
  supplier_name text NOT NULL,
  total_amount decimal(10, 2) NOT NULL DEFAULT 0,
  vat_amount decimal(10, 2) NOT NULL DEFAULT 0,
  category text NOT NULL DEFAULT 'Other',
  file_url text,
  file_name text,
  deleted_at timestamptz DEFAULT now(),
  created_at timestamptz NOT NULL
);

ALTER TABLE deleted_invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own deleted invoices"
  ON deleted_invoices
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own deleted invoices"
  ON deleted_invoices
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_deleted_invoices_user_id ON deleted_invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_deleted_invoices_deleted_at ON deleted_invoices(deleted_at DESC);
