/*
  # Create fixed assets management table

  1. New Tables
    - `fixed_assets`
      - `id` (uuid, primary key) - Unique identifier for the asset
      - `user_id` (uuid, foreign key) - References auth.users
      - `asset_name` (text) - Name/description of the asset
      - `purchase_price` (decimal) - Original purchase price in EUR
      - `depreciation_rate` (decimal) - Annual depreciation percentage (0-100)
      - `purchase_date` (date) - Date when the asset was purchased
      - `created_at` (timestamptz) - When the record was created
      - `updated_at` (timestamptz) - When the record was last updated
  
  2. Security
    - Enable RLS on `fixed_assets` table
    - Add policy for authenticated users to read their own assets
    - Add policy for authenticated users to insert their own assets
    - Add policy for authenticated users to update their own assets
    - Add policy for authenticated users to delete their own assets
  
  3. Indexes
    - Index on user_id for faster queries
    - Index on purchase_date for sorting and filtering

  ## Notes
  - All monetary values are stored in EUR
  - Depreciation rate is stored as a percentage (e.g., 20 for 20%)
  - Current asset value is calculated based on straight-line depreciation
  - The system supports custom depreciation rates per asset
*/

CREATE TABLE IF NOT EXISTS fixed_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  asset_name text NOT NULL,
  purchase_price decimal(12, 2) NOT NULL DEFAULT 0,
  depreciation_rate decimal(5, 2) NOT NULL DEFAULT 0,
  purchase_date date NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE fixed_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own assets"
  ON fixed_assets
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assets"
  ON fixed_assets
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own assets"
  ON fixed_assets
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own assets"
  ON fixed_assets
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_fixed_assets_user_id ON fixed_assets(user_id);
CREATE INDEX IF NOT EXISTS idx_fixed_assets_purchase_date ON fixed_assets(purchase_date DESC);

CREATE OR REPLACE FUNCTION update_fixed_assets_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER fixed_assets_updated_at
  BEFORE UPDATE ON fixed_assets
  FOR EACH ROW
  EXECUTE FUNCTION update_fixed_assets_updated_at();
