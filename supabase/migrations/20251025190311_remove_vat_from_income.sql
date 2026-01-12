/*
  # Remove VAT Amount from Income Table

  1. Changes
    - Remove `vat_amount` column from income table
    
  2. Notes
    - VAT tracking is only needed for expenses, not income
    - This simplifies income tracking
*/

-- Remove vat_amount column from income table
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'income' AND column_name = 'vat_amount'
  ) THEN
    ALTER TABLE income DROP COLUMN vat_amount;
  END IF;
END $$;