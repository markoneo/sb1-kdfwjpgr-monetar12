/*
  # Remove File Storage Columns

  1. Changes
    - Drop file_url column from invoices table
    - Drop file_name column from invoices table
    - We only need the extracted data, not the actual files

  2. Notes
    - This change saves storage space and simplifies the system
    - All invoice data is preserved, only file references are removed
*/

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'invoices' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE invoices DROP COLUMN file_url;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'invoices' AND column_name = 'file_name'
  ) THEN
    ALTER TABLE invoices DROP COLUMN file_name;
  END IF;
END $$;