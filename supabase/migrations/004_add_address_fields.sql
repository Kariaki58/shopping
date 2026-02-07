-- Add address fields to orders table
ALTER TABLE orders
ADD COLUMN IF NOT EXISTS customer_state TEXT,
ADD COLUMN IF NOT EXISTS customer_city TEXT,
ADD COLUMN IF NOT EXISTS customer_address TEXT;

-- Add comment for documentation
COMMENT ON COLUMN orders.customer_state IS 'Customer state/province';
COMMENT ON COLUMN orders.customer_city IS 'Customer city';
COMMENT ON COLUMN orders.customer_address IS 'Customer full address';

