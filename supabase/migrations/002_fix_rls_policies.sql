-- Fix RLS policies for vendor creation
-- This migration fixes the issue where new users can't create vendor profiles

-- First, ensure the function exists (in case migration 001 wasn't run yet)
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
  
  -- Also create wallet if it doesn't exist
  INSERT INTO wallets (vendor_id, balance, total_earnings, total_charges)
  VALUES (p_user_id, 0, 0, 0)
  ON CONFLICT (vendor_id) DO NOTHING;
  
  RETURN v_vendor_id;
END;
$$;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Vendors can insert their own profile" ON vendors;

-- Recreate the insert policy - allow if user_id matches auth.uid() OR if using the function
-- The function will bypass RLS anyway, but this helps with direct inserts
CREATE POLICY "Vendors can insert their own profile"
  ON vendors FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND 
    auth.uid() = user_id
  );

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION create_vendor_profile TO authenticated;
GRANT EXECUTE ON FUNCTION create_vendor_profile TO anon;
GRANT EXECUTE ON FUNCTION create_vendor_profile TO service_role;

