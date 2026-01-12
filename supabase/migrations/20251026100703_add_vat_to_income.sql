/*
  # Add VAT field to income table

  1. Changes
    - Add `vat_amount` column to `income` table
    - Default value is 0 for existing records
    - Type is numeric to match invoice table structure

  2. Notes
    - This allows tracking VAT separately from total income amount
    - Matches the structure of the invoices table for consistency
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'income' AND column_name = 'vat_amount'
  ) THEN
    ALTER TABLE income ADD COLUMN vat_amount numeric DEFAULT 0;
  END IF;
END $$;