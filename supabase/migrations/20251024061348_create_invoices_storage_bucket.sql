/*
  # Create storage bucket for invoices

  1. Storage Setup
    - Create 'invoices' bucket for storing invoice files
    - Set bucket to private for security
    - Configure file size limit to 10MB
    
  2. Security
    - Bucket is private (public = false)
    - RLS policies control access
*/

-- Create the invoices storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'invoices',
  'invoices',
  false,
  10485760,
  ARRAY['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
)
ON CONFLICT (id) DO NOTHING;