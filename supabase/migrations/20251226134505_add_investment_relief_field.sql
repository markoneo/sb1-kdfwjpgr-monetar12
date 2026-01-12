/*
  # Add investment relief to fixed assets

  1. Changes
    - Add investment_relief_percentage field for first-year tax relief
  
  2. New Column
    - `investment_relief_percentage` (decimal) - First year investment relief percentage (0-100%)

  ## Notes
  - Field is optional (not required)
  - Default value: 0
  - Investment relief amount = purchase_price * (investment_relief_percentage / 100)
  - Typically used for first-year capital allowances or investment incentives
  - This is a one-time benefit applied in the first year of ownership
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fixed_assets' AND column_name = 'investment_relief_percentage'
  ) THEN
    ALTER TABLE fixed_assets ADD COLUMN investment_relief_percentage decimal(5, 2) DEFAULT 0;
  END IF;
END $$;
