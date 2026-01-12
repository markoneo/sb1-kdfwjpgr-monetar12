/*
  # Create storage policies for invoice files

  1. Storage Setup
    - Storage bucket 'invoices' is already created
    - Files are organized by user_id: {user_id}/{filename}

  2. Security Policies
    - Authenticated users can upload files to their own folder
    - Authenticated users can view files in their own folder
    - Authenticated users can delete files in their own folder

  3. Important Notes
    - Bucket is private (public = false) for security
    - All file operations require authentication
    - Files are scoped to user folders using auth.uid()
*/

-- Policy: Users can upload their own invoice files
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Users can upload own invoice files'
  ) THEN
    CREATE POLICY "Users can upload own invoice files"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'invoices' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;
END $$;

-- Policy: Users can view their own invoice files
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Users can view own invoice files'
  ) THEN
    CREATE POLICY "Users can view own invoice files"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'invoices' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;
END $$;

-- Policy: Users can delete their own invoice files
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'storage' 
    AND tablename = 'objects' 
    AND policyname = 'Users can delete own invoice files'
  ) THEN
    CREATE POLICY "Users can delete own invoice files"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (bucket_id = 'invoices' AND auth.uid()::text = (storage.foldername(name))[1]);
  END IF;
END $$;