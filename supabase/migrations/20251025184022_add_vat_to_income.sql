/*
  # Add VAT Amount to Income Table

  1. Changes
    - Add `vat_amount` column to income table
    - Store VAT/tax amount for income records
    - Default value is 0 for existing records

  2. Notes
    - This allows tracking VAT on income alongside expenses
    - Important for proper tax accounting and reporting
*/

-- Add vat_amount column to income table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'income' AND column_name = 'vat_amount'
  ) THEN
    ALTER TABLE income ADD COLUMN vat_amount decimal(10, 2) NOT NULL DEFAULT 0;
  END IF;
END $$;