# Quick Fix for RLS Error on Signup

If you're getting "new row violates row-level security policy for table vendors" error, follow these steps:

## Step 1: Run the Migration

Go to your Supabase dashboard → SQL Editor and run this SQL:

```sql
-- Create the function that bypasses RLS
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

-- Grant permissions
GRANT EXECUTE ON FUNCTION create_vendor_profile TO authenticated;
GRANT EXECUTE ON FUNCTION create_vendor_profile TO anon;
```

## Step 2: Disable Email Confirmation (Recommended for Testing)

1. Go to Supabase Dashboard → Authentication → Settings
2. Find "Enable email confirmations"
3. **Disable it** (turn it off)
4. Save

This ensures the session is immediately available after signup.

## Step 3: Verify the Function Exists

Run this query to check:

```sql
SELECT proname, proargnames 
FROM pg_proc 
WHERE proname = 'create_vendor_profile';
```

You should see the function listed.

## Step 4: Test Signup Again

Try creating an account again. The function should bypass RLS and create the vendor profile.

## Alternative: If Function Still Doesn't Work

If the function approach doesn't work, you can temporarily modify the RLS policy:

```sql
-- Temporarily allow inserts (NOT RECOMMENDED FOR PRODUCTION)
DROP POLICY IF EXISTS "Vendors can insert their own profile" ON vendors;

CREATE POLICY "Vendors can insert their own profile"
  ON vendors FOR INSERT
  WITH CHECK (true);  -- This allows anyone to insert - USE ONLY FOR TESTING
```

**⚠️ WARNING**: The above policy allows anyone to insert vendors. Only use this for testing, then revert to the proper policy.

## Proper RLS Policy (After Testing)

Once everything works, use this proper policy:

```sql
DROP POLICY IF EXISTS "Vendors can insert their own profile" ON vendors;

CREATE POLICY "Vendors can insert their own profile"
  ON vendors FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL AND 
    auth.uid() = user_id
  );
```

