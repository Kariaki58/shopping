-- Quick check script to verify short URL setup
-- Run this in Supabase SQL Editor to check if everything is set up correctly

-- 1. Check if table exists
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'short_urls'
) AS table_exists;

-- 2. Check RLS policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'short_urls'
ORDER BY policyname;

-- 3. Check if a specific short URL exists (replace '8CsXRU' with your code)
SELECT * FROM short_urls WHERE short_code = '8CsXRU';

-- 4. List all short URLs (if any exist)
SELECT short_code, original_url, click_count, created_at 
FROM short_urls 
ORDER BY created_at DESC 
LIMIT 10;

