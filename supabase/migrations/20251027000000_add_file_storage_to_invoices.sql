/*
  # Add File Storage Support to Invoices

  1. Changes
    - Add file_url column to invoices table (optional, for uploaded images)
    - Add file_name column to invoices table (optional, stores original filename)
  
  2. Notes
    - Columns are nullable because CSV imports won't have files
    - Files will be stored in the 'invoices' storage bucket
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'invoices' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE invoices ADD COLUMN file_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'invoices' AND column_name = 'file_name'
  ) THEN
    ALTER TABLE invoices ADD COLUMN file_name text;
  END IF;
END $$;
