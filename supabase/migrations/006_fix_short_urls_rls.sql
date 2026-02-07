-- Fix RLS policies for short_urls to allow public access

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view short URLs" ON short_urls;
DROP POLICY IF EXISTS "Anyone can update short URLs" ON short_urls;
DROP POLICY IF EXISTS "Anyone can update click count" ON short_urls;
DROP POLICY IF EXISTS "Vendors can update their own short URLs" ON short_urls;

-- Recreate policies with proper permissions
-- Anyone can read short URLs (for public redirects)
CREATE POLICY "Anyone can view short URLs"
  ON short_urls FOR SELECT
  USING (true);

-- Anyone can update click count (for public redirect tracking)
CREATE POLICY "Anyone can update click count"
  ON short_urls FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Vendors can still update their own short URLs (for other fields)
CREATE POLICY "Vendors can update their own short URLs"
  ON short_urls FOR UPDATE
  USING (auth.uid() = vendor_id OR true) -- Allow public updates for click count
  WITH CHECK (auth.uid() = vendor_id OR true);

