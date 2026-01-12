/*
  # Fix Storage Policies for Invoices Bucket

  1. Changes
    - Create storage policies for the invoices bucket to allow authenticated users to:
      - Upload their own files
      - View their own files
      - Delete their own files
  
  2. Security
    - All policies verify that auth.uid() matches the user_id in the file path
    - Only authenticated users can access the storage bucket
*/

-- Allow authenticated users to upload files to their own folder
CREATE POLICY "Users can upload own invoices"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'invoices' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to view their own files
CREATE POLICY "Users can view own invoices"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'invoices' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to delete their own files
CREATE POLICY "Users can delete own invoices"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'invoices' AND
  (storage.foldername(name))[1] = auth.uid()::text
);