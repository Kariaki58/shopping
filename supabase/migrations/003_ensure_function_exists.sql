-- Ensure the create_vendor_profile function exists and is accessible
-- Run this if you're still getting RLS errors

-- Drop and recreate the function to ensure it's correct
DROP FUNCTION IF EXISTS create_vendor_profile(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT);

CREATE OR REPLACE FUNCTION create_vendor_profile(
  p_user_id UUID,
  p_business_name TEXT,
  p_phone TEXT,
  p_email TEXT,
  p_whatsapp_number TEXT,
  p_slug TEXT,
  p_description TEXT DEFAULT NULL
)
RETURNS UUID
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_vendor_id UUID;
BEGIN
  -- Insert vendor profile (bypasses RLS because of SECURITY DEFINER)
  INSERT INTO vendors (
    user_id,
    business_name,
    phone,
    email,
    whatsapp_number,
    slug,
    description
  ) VALUES (
    p_user_id,
    p_business_name,
    p_phone,
    p_email,
    p_whatsapp_number,
    p_slug,
    p_description
  )
  RETURNING id INTO v_vendor_id;
  
  -- Create wallet if it doesn't exist
  INSERT INTO wallets (vendor_id, balance, total_earnings, total_charges)
  VALUES (p_user_id, 0, 0, 0)
  ON CONFLICT (vendor_id) DO NOTHING;
  
  RETURN v_vendor_id;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION create_vendor_profile(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION create_vendor_profile(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION create_vendor_profile(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT) TO service_role;

-- Verify the function was created
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'create_vendor_profile'
  ) THEN
    RAISE NOTICE 'Function create_vendor_profile created successfully';
  ELSE
    RAISE EXCEPTION 'Function creation failed';
  END IF;
END $$;

