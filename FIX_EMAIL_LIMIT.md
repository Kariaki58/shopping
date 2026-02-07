# Fix Email Rate Limit - Step by Step

## Option 1: Disable Email Confirmation (IMMEDIATE FIX)

### Steps:

1. **Open Supabase Dashboard**
   - Go to https://supabase.com/dashboard
   - Log in to your account

2. **Select Your Project**
   - Click on the project you're using for this app

3. **Navigate to Authentication Settings**
   - In the left sidebar, click **"Authentication"**
   - Then click **"Settings"** (or go directly to Authentication → Settings)

4. **Disable Email Confirmation**
   - Scroll down to find **"Enable email confirmations"**
   - **Toggle it OFF** (it should be gray/unchecked)
   - Click **"Save"** at the bottom

5. **Test Signup Again**
   - Go back to your app
   - Try signing up again
   - It should work immediately without sending emails!

## Option 2: Wait for Rate Limit to Reset

If you can't disable email confirmation right now:
- Wait **1 hour** for the rate limit to reset
- Or wait **24 hours** for a complete reset

## Option 3: Use a Different Email

If you're testing:
- Use a different email address (e.g., test2@example.com)
- Each email address has its own rate limit

## Visual Guide

```
Supabase Dashboard
  └── Your Project
      └── Authentication (left sidebar)
          └── Settings
              └── "Enable email confirmations" ← TURN THIS OFF
                  └── Save
```

## After Disabling Email Confirmation

✅ Users can sign up immediately  
✅ No emails are sent  
✅ No rate limit issues  
✅ Perfect for development/testing  

⚠️ **Note**: For production, you may want to re-enable email confirmation for security.

