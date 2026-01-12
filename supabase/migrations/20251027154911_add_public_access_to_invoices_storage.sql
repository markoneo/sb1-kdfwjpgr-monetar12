/*
  # Add Public Access to Invoices Storage

  1. Changes
    - Add policy to allow public access to view invoice files
    - This is needed because users need to view the invoice images in the browser
  
  2. Security
    - Only SELECT (view) access is public
    - Upload and delete still require authentication and ownership
*/

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Public can view invoice files" ON storage.objects;

-- Allow anyone to view invoice files (for displaying in the UI)
CREATE POLICY "Public can view invoice files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'invoices');