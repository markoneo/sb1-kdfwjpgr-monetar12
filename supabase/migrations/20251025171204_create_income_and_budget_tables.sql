/*
  # Create Income and Budget Tables

  1. New Tables
    - `income`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `income_date` (date, when income was received)
      - `source_name` (text, payer or income source)
      - `amount` (decimal, total income amount)
      - `category` (text, income category)
      - `notes` (text, optional notes)
      - `created_at` (timestamptz, when record was created)

    - `budgets`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `category` (text, budget category name)
      - `limit_amount` (decimal, budget limit for category)
      - `period` (text, budget period: 'monthly', 'quarterly', 'yearly')
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to manage their own data
    - SELECT, INSERT, UPDATE, DELETE policies for own records
*/

-- Create income table
CREATE TABLE IF NOT EXISTS income (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  income_date date NOT NULL,
  source_name text NOT NULL,
  amount decimal(10, 2) NOT NULL DEFAULT 0,
  category text NOT NULL DEFAULT 'Other',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on income
ALTER TABLE income ENABLE ROW LEVEL SECURITY;

-- Income policies
CREATE POLICY "Users can view own income"
  ON income FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own income"
  ON income FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own income"
  ON income FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own income"
  ON income FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create budgets table
CREATE TABLE IF NOT EXISTS budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  category text NOT NULL,
  limit_amount decimal(10, 2) NOT NULL DEFAULT 0,
  period text NOT NULL DEFAULT 'monthly',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, category, period)
);

-- Enable RLS on budgets
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Budget policies
CREATE POLICY "Users can view own budgets"
  ON budgets FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own budgets"
  ON budgets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own budgets"
  ON budgets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own budgets"
  ON budgets FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_income_user_date ON income(user_id, income_date DESC);
CREATE INDEX IF NOT EXISTS idx_income_category ON income(category);
CREATE INDEX IF NOT EXISTS idx_budgets_user_category ON budgets(user_id, category);