/*
  # Add per-year depreciation rates to fixed assets

  1. Changes
    - Add columns for individual year depreciation rates (year 1-5)
    - Each column stores the depreciation percentage for that specific year
    - Maintains backward compatibility with existing depreciation_rate column
  
  2. New Columns
    - `year1_rate` (decimal) - Depreciation rate for year 1 (0-100%)
    - `year2_rate` (decimal) - Depreciation rate for year 2 (0-100%)
    - `year3_rate` (decimal) - Depreciation rate for year 3 (0-100%)
    - `year4_rate` (decimal) - Depreciation rate for year 4 (0-100%)
    - `year5_rate` (decimal) - Depreciation rate for year 5 (0-100%)

  ## Notes
  - Each year can have a different depreciation rate
  - Rates are stored as percentages (e.g., 20 for 20%)
  - System calculates depreciation based on per-year rates
  - Provides more accurate and flexible depreciation modeling
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fixed_assets' AND column_name = 'year1_rate'
  ) THEN
    ALTER TABLE fixed_assets ADD COLUMN year1_rate decimal(5, 2) DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fixed_assets' AND column_name = 'year2_rate'
  ) THEN
    ALTER TABLE fixed_assets ADD COLUMN year2_rate decimal(5, 2) DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fixed_assets' AND column_name = 'year3_rate'
  ) THEN
    ALTER TABLE fixed_assets ADD COLUMN year3_rate decimal(5, 2) DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fixed_assets' AND column_name = 'year4_rate'
  ) THEN
    ALTER TABLE fixed_assets ADD COLUMN year4_rate decimal(5, 2) DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'fixed_assets' AND column_name = 'year5_rate'
  ) THEN
    ALTER TABLE fixed_assets ADD COLUMN year5_rate decimal(5, 2) DEFAULT 0;
  END IF;
END $$;
