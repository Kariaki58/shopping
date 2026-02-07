-- Create short_urls table for URL shortening
CREATE TABLE IF NOT EXISTS short_urls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  short_code TEXT NOT NULL UNIQUE,
  original_url TEXT NOT NULL,
  vendor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  click_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(short_code)
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_short_urls_code ON short_urls(short_code);
CREATE INDEX IF NOT EXISTS idx_short_urls_product_id ON short_urls(product_id);
CREATE INDEX IF NOT EXISTS idx_short_urls_vendor_id ON short_urls(vendor_id);

-- RLS Policies for short_urls
ALTER TABLE short_urls ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view short URLs" ON short_urls;
DROP POLICY IF EXISTS "Anyone can update short URLs" ON short_urls;
DROP POLICY IF EXISTS "Vendors can create short URLs for their products" ON short_urls;
DROP POLICY IF EXISTS "Vendors can update their own short URLs" ON short_urls;
DROP POLICY IF EXISTS "Vendors can delete their own short URLs" ON short_urls;

-- Anyone can read short URLs (for redirects) - PUBLIC ACCESS
CREATE POLICY "Anyone can view short URLs"
  ON short_urls FOR SELECT
  USING (true);

-- Anyone can update click count (for tracking)
CREATE POLICY "Anyone can update short URLs"
  ON short_urls FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Vendors can create short URLs for their products
CREATE POLICY "Vendors can create short URLs for their products"
  ON short_urls FOR INSERT
  WITH CHECK (
    auth.uid() = vendor_id AND
    EXISTS (
      SELECT 1 FROM products
      WHERE products.id = short_urls.product_id
      AND products.vendor_id = auth.uid()
    )
  );

-- Vendors can update their own short URLs
CREATE POLICY "Vendors can update their own short URLs"
  ON short_urls FOR UPDATE
  USING (auth.uid() = vendor_id);

-- Anyone can update click count (for public redirects)
CREATE POLICY "Anyone can update click count"
  ON short_urls FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Vendors can delete their own short URLs
CREATE POLICY "Vendors can delete their own short URLs"
  ON short_urls FOR DELETE
  USING (auth.uid() = vendor_id);

-- Function to generate unique short code
CREATE OR REPLACE FUNCTION generate_short_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  chars TEXT := 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
  code_length INTEGER := 6;
BEGIN
  FOR i IN 1..code_length LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::INTEGER, 1);
  END LOOP;
  
  -- Check if code already exists, regenerate if needed
  WHILE EXISTS (SELECT 1 FROM short_urls WHERE short_code = result) LOOP
    result := '';
    FOR i IN 1..code_length LOOP
      result := result || substr(chars, floor(random() * length(chars) + 1)::INTEGER, 1);
    END LOOP;
  END LOOP;
  
  RETURN result;
END;
$$;

