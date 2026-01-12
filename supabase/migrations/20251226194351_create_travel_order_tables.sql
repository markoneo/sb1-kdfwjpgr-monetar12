/*
  # Create Travel Order System Tables

  1. New Tables
    - `companies` - Store company information
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `company_name` (text)
      - `address` (text)
      - `tax_id` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `vehicles` - Store vehicle information
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `vehicle_type` (text) - private, company, other
      - `make_model` (text)
      - `license_plate` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `employees` - Store employee information
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `full_name` (text)
      - `id_number` (text)
      - `job_title` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `km_expenses` - Store km expense rates
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `rate_per_km` (decimal)
      - `is_active` (boolean)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `travel_orders` - Store daily travel orders
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `company_id` (uuid, foreign key)
      - `employee_id` (uuid, foreign key)
      - `vehicle_id` (uuid, foreign key)
      - `travel_order_number` (text)
      - `date_issue` (date)
      - `date_trip` (date)
      - `route_from` (text)
      - `route_to` (text)
      - `route_return` (text)
      - `purpose` (text)
      - `odometer_start` (decimal)
      - `odometer_end` (decimal)
      - `total_distance` (decimal)
      - `km_rate` (decimal)
      - `km_amount` (decimal)
      - `total_amount` (decimal)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
*/

-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  company_name text NOT NULL,
  address text NOT NULL,
  tax_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own companies"
  ON companies FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own companies"
  ON companies FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own companies"
  ON companies FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own companies"
  ON companies FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create vehicles table
CREATE TABLE IF NOT EXISTS vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  vehicle_type text NOT NULL CHECK (vehicle_type IN ('private', 'company', 'other')),
  make_model text NOT NULL,
  license_plate text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own vehicles"
  ON vehicles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own vehicles"
  ON vehicles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own vehicles"
  ON vehicles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own vehicles"
  ON vehicles FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  full_name text NOT NULL,
  id_number text NOT NULL,
  job_title text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own employees"
  ON employees FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own employees"
  ON employees FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own employees"
  ON employees FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own employees"
  ON employees FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create km_expenses table
CREATE TABLE IF NOT EXISTS km_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  rate_per_km decimal(10, 2) NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE km_expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own km expenses"
  ON km_expenses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own km expenses"
  ON km_expenses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own km expenses"
  ON km_expenses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own km expenses"
  ON km_expenses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create travel_orders table
CREATE TABLE IF NOT EXISTS travel_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  company_id uuid REFERENCES companies(id) ON DELETE SET NULL,
  employee_id uuid REFERENCES employees(id) ON DELETE SET NULL,
  vehicle_id uuid REFERENCES vehicles(id) ON DELETE SET NULL,
  travel_order_number text NOT NULL,
  date_issue date NOT NULL,
  date_trip date NOT NULL,
  route_from text NOT NULL,
  route_to text NOT NULL,
  route_return text,
  purpose text NOT NULL,
  odometer_start decimal(10, 2) NOT NULL,
  odometer_end decimal(10, 2) NOT NULL,
  total_distance decimal(10, 2) NOT NULL,
  km_rate decimal(10, 2) NOT NULL,
  km_amount decimal(10, 2) NOT NULL,
  total_amount decimal(10, 2) NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE travel_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own travel orders"
  ON travel_orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own travel orders"
  ON travel_orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own travel orders"
  ON travel_orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own travel orders"
  ON travel_orders FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON companies(user_id);
CREATE INDEX IF NOT EXISTS idx_vehicles_user_id ON vehicles(user_id);
CREATE INDEX IF NOT EXISTS idx_employees_user_id ON employees(user_id);
CREATE INDEX IF NOT EXISTS idx_km_expenses_user_id ON km_expenses(user_id);
CREATE INDEX IF NOT EXISTS idx_travel_orders_user_id ON travel_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_travel_orders_date_trip ON travel_orders(date_trip);
