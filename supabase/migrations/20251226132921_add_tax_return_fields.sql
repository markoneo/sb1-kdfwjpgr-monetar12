/*
  # Add tax return fields to fixed assets

  1. Changes
    - Add tax_return_eligible boolean field to track if asset qualifies for tax deductions
    - Add tax_return_percentage field to store the deductible percentage
  
  2. New Columns
    - `tax_return_eligible` (boolean) - Whether the asset is eligible for tax return/deduction
    - `tax_return_percentage` (decimal) - Percentage of purchase price that can be deducted (0-100%)

  ## Notes
  - Both fields are optional (not required)
  - Default values: eligible = false, percentage = 0
  - Tax return amount = purchase_price * (tax_return_percentage / 100)
  - Useful for tracking investment tax credits, deductions, or incentives
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fixed_assets' AND column_name = 'tax_return_eligible'
  ) THEN
    ALTER TABLE fixed_assets ADD COLUMN tax_return_eligible boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fixed_assets' AND column_name = 'tax_return_percentage'
  ) THEN
    ALTER TABLE fixed_assets ADD COLUMN tax_return_percentage decimal(5, 2) DEFAULT 0;
  END IF;
END $$;
